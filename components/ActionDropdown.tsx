"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import Image from "next/image";
import { Models } from "node-appwrite";
import { actionsDropdownItems } from "@/constants";
import Link from "next/link";
import { constructDownloadUrl } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { usePathname } from "next/navigation";
import { deleteFile, renameFile, updateFileUsers } from "@/lib/actions/file.action";
import { FileDetails, ShareInput } from "./ActionsModalContent";

/**
 * ActionDropdown
 *
 * Componente que proporciona un menú de acciones para un archivo (rename, share, delete, download, details).
 * - Cliente (`use client`) porque maneja UI interactiva (dropdown + dialog).
 * - Props: { file: Models.Document } — el documento Appwrite con id, name, extension, bucketFileId, etc.
 *
 * Arquitectura de estado:
 * - isModalOpen: boolean — controla si el Dialog está abierto
 * - isDropdownOpen: boolean — controla si el DropdownMenu está abierto
 * - action: ActionType | null — acción seleccionada del dropdown (rename/share/delete/download/details)
 * - name: string — nombre de archivo para renaming (inicializado con file.name)
 * - isLoading: boolean — controla estado de envío a servidor
 * - emails: string[] — array de emails para la acción "share"
 *
 * Flujo principal:
 * 1. Usuario hace click en el ícono de puntos (dots) → abre DropdownMenu con acciones.
 * 2. Usuario selecciona una acción del dropdown.
 * 3. Si es "rename", "share", "delete", o "details": cierra dropdown y abre Dialog modal.
 * 4. El Dialog renderiza contenido dinámico según la acción (renderDialogContent).
 * 5. Usuario completa la acción (renaming, sharing, deleting) y hace click en "submit".
 * 6. handleAction() llama la server action correspondiente (renameFile, updateFileUsers, deleteFile).
 * 7. Si tuvo éxito, cierra el modal y limpia los estados.
 *
 * Acciones soportadas:
 * - Rename: Editar name, llamar renameFile(), revalidate cache
 * - Share: Ingresar emails, llamar updateFileUsers(), actualizar lista de compartidos
 * - Delete: Confirmar y llamar deleteFile(), remover archivo del bucket y DB
 * - Download: Link directo (no requiere dialog)
 * - Details: Modal read-only con info del archivo
 *
 * Nota: La acción "download" usa un <Link> directo sin pasar por modal o server action.
 */

const ActionDropdown = ({ file }: { file: Models.Document }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [action, setAction] = useState<ActionType | null>(null);
  const [name, setName] = useState(file.name);
  const [isLoading, setIsLoading] = useState(false);
  const [emails, setEmails] = useState<string[]>([]);

  const path = usePathname();

  /**
   * closeAllModals
   *
   * Limpia toda la UI de interacción: cierra dialog, dropdown, limpia estados.
   * Se llama tras una acción exitosa o cuando usuario hace "Cancel".
   */
  const closeAllModals = () => {
    setIsModalOpen(false);
    setIsDropdownOpen(false);
    setAction(null);
    setName(file.name); // Resetea el campo de rename al nombre original
    //   setEmails([]);
  };

  /**
   * handleAction
   *
   * Ejecuta la acción del servidor seleccionada (rename, share, delete).
   * - Mapea action.value a su correspondiente server action.
   * - Pone isLoading=true mientras se ejecuta.
   * - Si el servidor retorna true (éxito), cierra el modal.
   * - Si retorna false, mantiene el modal abierto para que el usuario reintente.
   */
  const handleAction = async () => {
    if (!action) return;
    setIsLoading(true);
    let success = false;

    // Mapeo: cada acción corresponde a una server action
    const actions = {
      rename: () =>
        renameFile({ fileId: file.$id, name, extension: file.extension, path }),
      share: () => updateFileUsers({ fileId: file.$id, emails, path }),
      delete: () =>
        deleteFile({ fileId: file.$id, bucketFileId: file.bucketFileId, path }),
    };

    // Ejecuta la server action y obtiene resultado
    success = await actions[action.value as keyof typeof actions]();

    // Si tuvo éxito, cierra el modal y limpia estados
    if (success) closeAllModals();

    setIsLoading(false);
  };

  /**
   * handleRemoveUser
   *
   * Remueve un usuario (por email) de la lista de compartidos.
   * - Filtra el email del array `emails`.
   * - Llama updateFileUsers con la lista actualizada.
   * - Si tuvo éxito, actualiza el estado local.
   */
  const handleRemoveUser = async (email: string) => {
    const updatedEmails = emails.filter((e) => e !== email);

    const success = await updateFileUsers({
      fileId: file.$id,
      emails: updatedEmails,
      path,
    });

    if (success) setEmails(updatedEmails);
    closeAllModals();
  };

  /**
   * renderDialogContent
   *
   * Renderiza el contenido del dialog dinámicamente según la acción seleccionada.
   * - "rename": Input para editar nombre del archivo
   * - "details": Componente FileDetails (read-only info)
   * - "share": Componente ShareInput con lista de emails y botón para remover
   * - "delete": Mensaje de confirmación
   *
   * Nota: El DialogFooter con botones Cancel/Submit solo aparece para
   * acciones que requieren submit (rename, delete, share). "Details" es read-only.
   */
  const renderDialogContent = () => {
    if (!action) return null;

    const { value, label } = action;

    return (
      <DialogContent className="shad-dialog button">
        <DialogHeader className="flex flex-col gap-3">
          <DialogTitle className="text-center text-light-100">
            {label}
          </DialogTitle>
          {value === "rename" && (
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          {value === "details" && <FileDetails file={file} />}
         
          {value === "share" && (
            <ShareInput
              file={file}
              onInputChange={setEmails}
              onRemove={handleRemoveUser}
            />
          )}
          {value === "delete" && (
            <p className="delete-confirmation">
              Are you sure you want to delete{` `}
              <span className="delete-file-name">{file.name}</span>?
            </p>
          )}
        </DialogHeader>
        {["rename", "delete", "share"].includes(value) && (
          <DialogFooter className="flex flex-col gap-3 md:flex-row">
            <Button onClick={closeAllModals} className="modal-cancel-button">
              Cancel
            </Button>
            <Button onClick={handleAction} className="modal-submit-button">
              <p className="capitalize">{value}</p>
              {isLoading && (
                <Image
                  src="/assets/icons/loader.svg"
                  alt="loader"
                  width={24}
                  height={24}
                  className="animate-spin"
                />
              )}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    );
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger className="shad-no-focus">
          <Image
            src="/assets/icons/dots.svg"
            alt="dots"
            width={34}
            height={34}
          />
        </DropdownMenuTrigger>
        {/* Menú dropdown con todas las acciones disponibles */}
        <DropdownMenuContent>
          <DropdownMenuLabel className="max-w-[200px] truncate">
            {file.name}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {/* Mapea actionsDropdownItems (de constants) a items clickeables */}
          {actionsDropdownItems.map((actionItem) => (
            <DropdownMenuItem
              key={actionItem.value}
              className="shad-dropdown-item"
              onClick={() => {
                setAction(actionItem);

                // Si la acción requiere un dialog modal, ábrelo
                // (download es directo, sin modal)
                if (
                  ["rename", "share", "delete", "details"].includes(
                    actionItem.value,
                  )
                ) {
                  setIsDropdownOpen(false);
                  setIsModalOpen(true);
                }
              }}
            >
              {/* Download es un Link directo; el resto es un div */}
              {actionItem.value === "download" ? (
                <Link
                  href={constructDownloadUrl(file.bucketFileId)}
                  download={file.name}
                  className="flex items-center gap-2"
                >
                  <Image
                    src={actionItem.icon}
                    alt={actionItem.label}
                    width={30}
                    height={30}
                  />
                  {actionItem.label}
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  <Image
                    src={actionItem.icon}
                    alt={actionItem.label}
                    width={30}
                    height={30}
                  />
                  {actionItem.label}
                </div>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* El dialog se renderiza con contenido dinámico según la acción */}
      {renderDialogContent()}
    </Dialog>
  );
};
export default ActionDropdown;