/**
 * ActionsModalContent.tsx
 *
 * Componentes auxiliares para mostrar contenido dentro del modal de acciones (ActionDropdown).
 * Proporciona tres componentes reutilizables:
 *
 * 1. ImageThumbnail: Muestra thumbnail + nombre + fecha de creación
 * 2. DetailRow: Fila label-value read-only (formato: "Format: pdf")
 * 3. FileDetails: Panel completo de detalles (format, size, owner, last edit)
 * 4. ShareInput: Input de emails + lista de usuarios compartidos con botón remove
 *
 * Uso:
 * - FileDetails se renderiza cuando el usuario selecciona "Details" en ActionDropdown
 * - ShareInput se renderiza cuando el usuario selecciona "Share" en ActionDropdown
 * - Ambas usan ImageThumbnail como encabezado (thumbnail + nombre)
 * - DetailRow es un componente interno para rows read-only en FileDetails
 *
 * Patrones:
 * - Componentes funcionales sin estado (stateless helpers)
 * - Props tipadas con Models.Document de Appwrite para type-safety
 * - Reutilizan estilos CSS existentes (.file-details-*, .share-*)
 * - ShareInput maneja input onChange via parent state (onInputChange callback)
 * - onRemove en ShareInput llama updateFileUsers en el servidor para remover email
 */

import { Models } from 'node-appwrite'
import React from 'react'
import Thumbnail from './Thumbnail';
import FormattedDateTime from './FormattedDateTime';
import { convertFileSize, formatDateTime } from '@/lib/utils';
import { Button } from './ui/button';
import { Input } from "@/components/ui/input";
import Image from "next/image";

/**
 * ImageThumbnail
 *
 * Componente que muestra el thumbnail del archivo junto con su nombre y fecha de creación.
 * Se reutiliza en FileDetails y ShareInput como encabezado común.
 *
 * @param file - Documento Appwrite con propiedades: type, extension, url, name, $createdAt
 * @returns JSX del thumbnail + nombre + fecha formateada
 */
const ImageThumbnail = ({ file }: { file: Models.Document }) => (
  <div className="file-details-thumbnail">
    <Thumbnail type={file.type} extension={file.extension} url={file.url} />
    <div className="flex flex-col">
      <p className="subtitle-2 mb-1">{file.name}</p>
      {/* Mostrar fecha de creación formateada usando componente FormattedDateTime */}
      <FormattedDateTime date={file.$createdAt} className="caption" />
    </div>
  </div>
);

/**
 * DetailRow
 *
 * Componente read-only que muestra una fila label-value.
 * Utilizado únicamente dentro de FileDetails para rows como "Format: pdf", "Size: 2.5MB", etc.
 *
 * @param label - Texto de la etiqueta (ej: "Format:", "Size:", "Owner:")
 * @param value - Valor a mostrar (ej: "pdf", "2.5MB", "John Doe")
 * @returns JSX de fila con estilo file-details-label y file-details-value
 */
const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex">
    <p className="file-details-label text-left">{label}</p>
    <p className="file-details-value text-left">{value}</p>
  </div>
);

/**
 * FileDetails
 *
 * Componente que muestra un panel completo de detalles del archivo (read-only).
 * Renderizado cuando el usuario hace click en "Details" dentro del ActionDropdown.
 *
 * Contenido mostrado:
 * - ImageThumbnail: thumbnail del archivo + nombre + fecha creación
 * - Format: extensión del archivo (ej: "pdf")
 * - Size: tamaño legible (convertido de bytes, ej: "2.5 MB")
 * - Owner: nombre completo del propietario del archivo
 * - Last edit: fecha de última modificación formateada
 *
 * Notas:
 * - Completamente read-only, no acepta entrada del usuario
 * - Props tipado con file: Models.Document para garantizar propiedades requeridas
 * - Reutiliza DetailRow para consistency en la presentación
 *
 * @param file - Documento Appwrite con propiedades: type, extension, url, name, $createdAt, size, owner, $updatedAt
 * @returns JSX del panel de detalles con thumbnail + 4 filas de información
 */
export const FileDetails = ({ file } : { file: Models.Document } ) => {

  return (
    <>
        {/* Mostrar thumbnail + nombre + fecha creación */}
        <ImageThumbnail file={file} />  
        <div className="space-y-4 px-2 pt-2">
        {/* Filas read-only mostrando formato, tamaño, propietario, última edición */}
        <DetailRow label="Format:" value={file.extension} />
        <DetailRow label="Size:" value={convertFileSize(file.size)} />
        <DetailRow label="Owner:" value={file.owner.fullName} />
        <DetailRow label="Last edit:" value={formatDateTime(file.$updatedAt)} />
      </div>

    </>
  )
}

/**
 * ShareInput Props Interface
 *
 * @typedef {Object} Props
 * @property {Models.Document} file - Documento del archivo a compartir (incluye users array)
 * @property {React.Dispatch<React.SetStateAction<string[]>>} onInputChange - Callback para actualizar lista de emails en parent
 * @property {(email: string) => void} onRemove - Callback para remover un email (llama updateFileUsers en servidor)
 */
interface Props {
  file: Models.Document;
  onInputChange: React.Dispatch<React.SetStateAction<string[]>>;
  onRemove: (email: string) => void;
}

/**
 * ShareInput
 *
 * Componente que permite compartir un archivo con múltiples usuarios vía email.
 * Renderizado cuando el usuario hace click en "Share" dentro del ActionDropdown.
 *
 * Funcionalidad:
 * - Input para ingresar direcciones de email (separadas por coma)
 * - Lista dinámica de usuarios con los que se comparte el archivo
 * - Botón "Remove" para cada email (ejecuta onRemove → updateFileUsers en servidor)
 * - Muestra contador de usuarios compartidos
 *
 * Flujo:
 * 1. Usuario ingresa email(s) en Input
 * 2. onInputChange captura el valor y actualiza estado parent (emails array)
 * 3. Al hacer click en Remove, onRemove es invocado con email
 * 4. Parent llama handleRemoveUser → executes updateFileUsers action en servidor
 * 5. Servidor actualiza file.users en Appwrite
 *
 * Notas:
 * - Input.trim().split(",") convierte "email1@ex.com,email2@ex.com" en array
 * - file.users es un array de strings (emails) desde Appwrite
 * - Acceso a file.users.length para mostrar contador
 * - Componentes read-only (ImageThumbnail) + editable (Input, Remove buttons)
 *
 * @param file - Documento Appwrite con propiedades: name, users[], extension, url, $createdAt
 * @param onInputChange - Callback para actualizar emails en state parent
 * @param onRemove - Callback para remover email (dispatch updateFileUsers)
 * @returns JSX del panel de compartir con thumbnail + input + lista de usuarios
 */
export const ShareInput = ({ file, onInputChange, onRemove }: Props) => {
  return (
    <>
      {/* Mostrar thumbnail + nombre + fecha creación (reutilizable) */}
      <ImageThumbnail file={file} />

      <div className="share-wrapper">
        <p className="subtitle-2 pl-1 text-light-100">
          Share file with other users
        </p>
        {/* Input para ingresar emails (separados por coma) → dispara onInputChange */}
        <Input
          type="email"
          placeholder="Enter email address"
          onChange={(e) => onInputChange(e.target.value.trim().split(","))}
          className="share-input-field"
        />
        <div className="pt-4">
          <div className="flex justify-between">
            <p className="subtitle-2 text-light-100">Shared with</p>
            {/* Mostrar contador dinámico de usuarios compartidos */}
            <p className="subtitle-2 text-light-200">
              {file.users.length} users
            </p>
          </div>

          {/* Lista de usuarios compartidos con botón Remove para cada uno */}
          <ul className="pt-2">
            {file.users.map((email: string) => (
              <li
                key={email}
                className="flex items-center justify-between gap-2"
              >
                <p className="subtitle-2">{email}</p>
                {/* Botón Remove: ejecuta onRemove(email) → server action updateFileUsers */}
                <Button
                  onClick={() => onRemove(email)}
                  className="share-remove-user"
                >
                  <Image
                    src="/assets/icons/remove.svg"
                    alt="Remove"
                    width={24}
                    height={24}
                    className="remove-icon"
                  />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

