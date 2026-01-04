/**
 * Page: app/(root)/[type]/page.tsx
 *
 * Server component que renderiza la lista de archivos filtrados por tipo.
 * Este archivo es una ruta dinámica Next.js que recibe `params.type` y
 * `searchParams` (query, sort). El componente es `async` porque realiza
 * llamadas a server actions (`getFiles`).
 *
 * Flujo principal:
 * 1. Leer `params.type` para determinar el tipo de archivos a mostrar (ej: "images")
 * 2. Leer `searchParams.query` y `searchParams.sort` para búsquedas y orden
 * 3. Convertir `type` a `types` usando `getFileTypesParams` (helper utility)
 * 4. Llamar `getFiles({ types, searchText, sort })` (server action) para recuperar datos
 * 5. Renderizar la colección: si hay archivos, mapear `files.documents` a `Card`; si no, mostrar mensaje vacío
 *
 * Consideraciones:
 * - Este archivo se ejecuta en el servidor; no usar hooks de cliente aquí.
 * - `getFileTypesParams` normaliza el tipo de ruta a un array de filtros entendibles por el backend.
 * - `getFiles` devuelve un objeto con `total` y `documents` (Modelos Appwrite).
 */

import Card from '@/components/Card';
import Sort from '@/components/Sort';
import { getFiles } from '@/lib/actions/file.action';
import { getFileTypesParams } from '@/lib/utils';
import { Models } from 'node-appwrite';
import React from 'react'
 
const page = async ({ searchParams, params }: SearchParamProps) => {
  // Ruta dinámica: 'type' viene de params (p. ej. /images, /videos)
  const type = ((await params)?.type as string) || '';

  // searchParams puede contener query (texto de búsqueda) y sort (campo de orden)
  const searchText = ((await searchParams)?.query as string) || "";
  const sort = ((await searchParams)?.sort as string) || "";

  // Normalizar el tipo a los parámetros esperados por getFiles
  const types = getFileTypesParams(type) as FileType[];

  // Llamada al servidor para recuperar archivos filtrados
  const files = await getFiles({ types, searchText, sort });

  return (
    <div className='page-container'>
      <section className='w-full'>
        {/* Título de la página basada en la ruta (tipo) */}
        <h1 className='h1 capitalize'> {type} </h1>

        <div className='total-size-section'>
          {/* TODO: reemplazar '0 MB' por valor real calculado desde files si es necesario */}
          <p className="body-1">
            Total: <span className="h5">0 MB</span>
          </p>
          <div className="sort-container">
            <p className="body-1 hidden text-light-200 sm:block">Sort by:</p>

            {/* Componente de ordenamiento (cliente) */}
            <Sort />
          </div>
        </div>
      </section>

      {/* Renderizado condicional: si hay archivos mostrar la lista, si no mostrar mensaje */}
      {files.total > 0 ? (
        <section className='file-list'>
          {files.documents.map((file: Models.Document) => (
            <React.Fragment key={file.$id}>
              {/* Cada archivo se renderiza usando el componente Card */}
              <Card file={file} />
            </React.Fragment>
          ))}
        </section>
      ) : (
        <p className='empty-list'>No files uploaded</p>
      )}

    </div>
  )
}

export default page


