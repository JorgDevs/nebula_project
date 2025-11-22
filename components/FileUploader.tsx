/**
 * FileUploader.tsx
 *
 * Componente cliente (use client) que proporciona funcionalidad drag-and-drop para cargar archivos.
 * Integra react-dropzone para aceptar archivos soltados y mostrar preview con carga.
 *
 * Flujo principal:
 * 1. Usuario arrastra/suelta archivo en el área de dropzone (o hace click en Upload)
 * 2. onDrop valida tamaño (MAX_FILE_SIZE = 50MB) por archivo
 * 3. Archivos válidos se añaden a estado local (files array)
 * 4. Se renderiza preview list con thumbnails + loader.gif durante carga
 * 5. uploadFile (server action) carga cada archivo en paralelo (Promise.all)
 * 6. Tras éxito, archivo se remueve del preview (setFiles filter)
 * 7. Toast notification para archivos rechazados (>50MB)
 *
 * Props:
 * - ownerId: ID del usuario propietario (string, de user session)
 * - accountId: ID de la cuenta Appwrite (string, de user session)
 * - className?: Clases TailwindCSS adicionales para el botón Upload
 *
 * Estado:
 * - files: File[] - Array de archivos en preview/carga (local state)
 *
 * Hooks:
 * - useDropzone (react-dropzone): Proporciona getRootProps/getInputProps para dropzone
 * - useToast: Para mostrar notificaciones (error si archivo es muy grande)
 * - usePathname: Obtiene ruta actual para pasar a uploadFile (revalidation)
 *
 * Patrones:
 * - Drag-and-drop activado en el div {...getRootProps()}
 * - Hidden input controlado por getInputProps()
 * - Promise.all para subidas paralelas (más eficiente que serial)
 * - handleRemoveFile limpia preview sin afectar al servidor
 * - Thumbnail dinámico según tipo de archivo (via getFileType)
 *
 * Notas:
 * - El componente es stateful pero delegación de carga al servidor via uploadFile
 * - No muestra estado de éxito en UI (confiamos en revalidatePath en servidor)
 * - file-loader.gif proporciona feedback visual durante upload
 */

'use client'

import React, {useCallback, useState} from 'react'
import {useDropzone} from 'react-dropzone'
import Image from 'next/image'
import { Button } from './ui/button'
import { cn, convertFileToUrl, getFileType } from '@/lib/utils'
import Thumbnail from './Thumbnail'
import { useToast } from "@/hooks/use-toast"
import { MAX_FILE_SIZE } from '@/constants'
import { set } from 'zod'
import { uploadFile } from '@/lib/actions/file.action'
import { usePathname } from "next/navigation";

/**
 * Props Interface
 *
 * @typedef {Object} Props
 * @property {string} ownerId - ID del propietario del archivo (del contexto de sesión)
 * @property {string} accountId - ID de la cuenta Appwrite (del contexto de sesión)
 * @property {string} [className] - Clases TailwindCSS opcionales para el botón Upload
 */
interface Props {
 ownerId: string;
 accountId: string;
 className?: string;

}

/**
 * FileUploader Component
 *
 * Componente que implementa drop-zone para cargar archivos con preview.
 * Los usuarios pueden arrastra/soltar archivos o hacer click en el botón Upload.
 *
 * @component
 * @param {string} ownerId - ID del propietario
 * @param {string} accountId - ID de cuenta Appwrite
 * @param {string} [className] - Clases opcionales para el botón
 * @returns {JSX.Element} Div con dropzone + preview list
 */
const FileUploader = ({ ownerId, accountId, className }: Props) => {
  const path = usePathname();
  const { toast } = useToast();
  
  // Estado local: archivos en preview/carga (se removería cuando uploadFile complete)
  const [files, setFiles] = useState<File[]>([]);
  

  /**
   * onDrop
   *
   * Callback disparado cuando el usuario suelta archivo(s) en la dropzone.
   * Valida tamaño de cada archivo y ejecuta uploadFile (server action) en paralelo.
   *
   * Flujo:
   * 1. setFiles con los acceptedFiles (muestra preview inmediatamente)
   * 2. Para cada archivo:
   *    a. Validar size > MAX_FILE_SIZE (50MB)
   *    b. Si rechazado: remover del preview + mostrar toast error
   *    c. Si válido: llamar uploadFile (server action) con file, ownerId, accountId, path
   *    d. Si upload exitoso: remover archivo del preview (setFiles filter)
   * 3. Promise.all espera que TODOS los uploads completen antes de retornar
   *
   * Notas de seguridad:
   * - Validación de tamaño en cliente (feedback rápido) + servidor (seguridad)
   * - uploadFile es una "use server" action - segura para credentials
   * - path se obtiene de usePathname para revalidatePath en servidor
   * - Toast usa custom error-toast class para visibilidad
   *
   * @param {File[]} acceptedFiles - Array de File objects desde react-dropzone
   */
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    // Mostrar archivos inmediatamente en preview
    setFiles(acceptedFiles);
    
    // Crear promises de carga para cada archivo
    const uploadPromises = acceptedFiles.map(async (file) => {
      // Validar tamaño del archivo (MAX_FILE_SIZE = 50MB)
      if (file.size > MAX_FILE_SIZE) {
        // Remover archivo del preview si es demasiado grande
        setFiles((prevFiles) => prevFiles.filter((f) => f.name !== file.name));

        // Mostrar toast de error con nombre del archivo y límite
        return toast({
            description: (
              <p className="body-2 text-white">
                <span className="font-semibold">{file.name}</span> is too large.
                Max file size is 50MB.
              </p>
            ),
            className: "error-toast",
          });
        }

        // Archivo válido: ejecutar server action uploadFile en paralelo
        return uploadFile({  file, ownerId, accountId, path}).then(
          (uploadFile) => {
          // Si upload fue exitoso, remover del preview
          if (uploadFile) {
            setFiles((prevFiles) => prevFiles.filter((f) => f.name !== file.name));
          }
        })
    });
    
    // Esperar que TODOS los uploads completen
    await Promise.all(uploadPromises);
  }, [ownerId, accountId, path]);
  
  // Inicializar dropzone con onDrop callback
  const {getRootProps, getInputProps } = useDropzone({onDrop})

  /**
   * handleRemoveFile
   *
   * Callback para remover un archivo del preview manualmente.
   * Disparado cuando usuario hace click en remove icon de un archivo.
   *
   * @param {React.MouseEvent} e - Click event (usar stopPropagation para no disparar dropzone)
   * @param {string} fileName - Nombre del archivo a remover
   */
  const handleRemoveFile = (
    e: React.MouseEvent<HTMLImageElement, MouseEvent>,
    fileName: string,
  ) => {
    // Prevenir que click propague a dropzone (evitar conflictos)
    e.stopPropagation();
    
    // Remover archivo del estado (filter por name)
    setFiles((prevFiles) => prevFiles.filter((file) => file.name !== fileName));
  };

  return (
    <div {...getRootProps()} className='cursor-pointer'>
      {/* Hidden input controlado por react-dropzone para file selection */}
      <input {...getInputProps()} />
      
      {/* Botón Upload: permite click para abrir file picker o arrastra/suelta archivos */}
      <Button type='button' className={cn('uploader-button', className)} >
        <Image
          src='/assets/icons/upload.svg'
          alt='upload'
          width={24}
          height={24}
        />{""}
        <p>Upload</p>
      </Button>
      
      {/* Preview list: mostrar archivos en carga/preview */}
      {files.length > 0 && (
        <ul className="uploader-preview-list">
          <h4 className="h4 text-light-100">Uploading</h4>

          {files.map((file, index) => {
            // Obtener tipo y extensión del archivo (ej: "pdf", "document")
            const { type, extension } = getFileType(file.name);

            return (
              <li
                key={`${file.name}-${index}`}
                className="uploader-preview-item"
              >
                <div className="flex items-center gap-3">
                  {/* Thumbnail según tipo de archivo */}
                  <Thumbnail
                    type={type}
                    extension={extension}
                    url={convertFileToUrl(file)}
                  />

                  {/* Nombre del archivo + loader.gif animado */}
                  <div className="preview-item-name">
                    {file.name}
                    {/* Loader animado (file-loader.gif) para mostrar feedback de carga */}
                    <Image
                      src="/assets/icons/file-loader.gif"
                      width={80}
                      height={26}
                      alt="Loader"
                    />
                  </div>
                </div>

                {/* Botón remove: remover archivo del preview (no afecta servidor) */}
                <Image
                  src="/assets/icons/remove.svg"
                  width={24}
                  height={24}
                  alt="Remove"
                  onClick={(e) => handleRemoveFile(e, file.name)}
                />
              </li>
            );
          })}
        </ul>
      )}
      
     
     
    </div>
  )
}

export default FileUploader
