/**
 * Search: components/Search.tsx
 *
 * Componente de búsqueda en tiempo real con dropdown de resultados.
 * Utilizado en Header para buscar archivos por nombre/texto.
 *
 * Características:
 * - Input searchable con ícono
 * - Debouncing de 300ms para optimizar requests (evita request en cada keystroke)
 * - Dropdown con resultados en vivo (lista de archivos encontrados)
 * - Navegación automática: click en resultado → redirige a [type]/page.tsx con query
 * - Normalización de tipos: "video"/"audio" → "/media", otros → "/[type]s"
 *
 * Estado:
 * - query: string de búsqueda actual (sincronizado con Input)
 * - debouncedQuery: versión debounced de query (dispara fetchFiles)
 * - results: array de documentos encontrados (Models.Document[])
 * - open: boolean que controla visibilidad del dropdown
 *
 * Hooks:
 * - usePathname(): obtiene ruta actual
 * - useSearchParams(): obtiene query params actuales
 * - useRouter(): para router.push() a rutas de tipo
 * - useDebounce(): debounce 300ms del query
 *
 * Notas:
 * - Es un client component ('use client')
 * - getFiles server action con { types: [], searchText: debouncedQuery }
 * - Si debouncedQuery vacío → cierra dropdown y limpia URL de query params
 * - Click en resultado → setOpen(false) + router.push() con query en URL
 * - Thumbnail 36px (size-9), con resultado de fecha y nombre del archivo
 */

'use client'

import React, { use, useEffect, useState } from 'react'
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { usePathname, useSearchParams } from 'next/navigation';
import { Models } from 'node-appwrite';
import { getFiles } from '@/lib/actions/file.action';
import { set } from 'zod';
import Thumbnail from './Thumbnail'
import FormattedDateTime from './FormattedDateTime';
import { useRouter } from 'next/navigation';
import { useDebounce } from 'use-debounce';

/**
 * Search Component
 *
 * @returns {JSX.Element} Input de búsqueda + dropdown de resultados
 *
 * Flujo:
 * 1. Usuario escribe en Input → setQuery()
 * 2. useDebounce espera 300ms → debouncedQuery actualiza
 * 3. useEffect escucha debouncedQuery → llamada getFiles()
 * 4. Resultados mapeados en dropdown <ul>
 * 5. Click en resultado → handleClickItem() → router.push() a ruta de tipo
 */
const Search = () => {
  // Estado del input: valor actual que escribe el usuario
  const [query, setQuery] = React.useState("");
  
  // SearchParams actuales de la URL (para sincronizar con query global)
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("query") || "";
  
  // Resultados de búsqueda: array de documentos encontrados
  const [results, setResults] = useState<Models.Document[]>([]);
  
  // Control de visibilidad del dropdown de resultados
  const [open, setOpen] = useState(false);
  
  // Router para navegar a [type]/page.tsx después de seleccionar resultado
  const router = useRouter();
  
  // Ruta actual (path) para limpiar URL cuando search es vacío
  const path = usePathname();
  
  // Debounce 300ms del query para evitar hacer request en cada keystroke
  // Esto optimiza rendimiento y evita sobrecarga del servidor
  const [debouncedQuery] = useDebounce(query, 300);


  // Effect 1: Ejecutar búsqueda cuando debouncedQuery cambia
  useEffect(() => {
    const fetchFiles = async () => {
      // Si query vacío: cerrar dropdown y limpiar URL de query params
      if (debouncedQuery.length === 0) {
        setResults([]);
        setOpen(false);
        // Remover query params de la URL actual
        return router.push(path.replace(searchParams.toString(), ""));
      }

      // Llamar server action getFiles con searchText
      // types: [] significa buscar en todos los tipos
      // searchText: debouncedQuery busca en nombre/contenido del archivo
      const files = await getFiles({ types: [] ,searchText: debouncedQuery });

      // Actualizar resultados y abrir dropdown
      setResults(files.documents);
      setOpen(true);
    };

    fetchFiles();
  }, [debouncedQuery]);

  // Effect 2: Sincronizar query local con searchParams de URL
  // Si searchParams.query es vacío, limpiar el input local
  useEffect(() => {
    if (!searchQuery) {
      setQuery("");
    }
  }, [searchQuery]);

  /**
   * Handler: Click en resultado de búsqueda
   * @param {Models.Document} file - Archivo seleccionado
   * 
   * Lógica:
   * 1. Cerrar dropdown y limpiar resultados
   * 2. Normalizar tipo de archivo: "video"/"audio" → "media", otros → "[type]s"
   * 3. Navegar a /${type}?query=${query}
   */
  const handleClickItem = (file: Models.Document) => {
    // Cerrar dropdown después de seleccionar
    setOpen(false);
    setResults([]);

    // Normalizar tipo: video/audio → media, documentos → documents, etc.
    // Navegar a ruta correspondiente y pasar query en URL
    router.push(
      `/${file.type === "video" || file.type === "audio" ? "media" : file.type + "s"}?query=${query}`,
    );
  };

  return (
    <div className="search">
      <div className='search-input-wrapper'>
        {/* Ícono de búsqueda */}
        <Image
          src="/assets/icons/search.svg"
          alt="Search"
          width={24}
          height={24}
        />
        
        {/* Input de búsqueda: onChange dispara setQuery() → debounce → fetchFiles */}
        <Input
          value={query}
          placeholder="Search..."
          className="search-input"
          onChange={(e) => setQuery(e.target.value)}
        />

        {/* Dropdown de resultados: visible si open=true */}
        {open && (
          <ul className='search-result'>
            {results.length > 0 ? (
              // Mapea cada resultado en una fila clickeable
              results.map((file) =>
                <li
                  className='flex items-center  justify-between '
                  key={file.$id}
                  onClick={() => handleClickItem(file)}
                  >
                  {/* Contenedor izquierdo: Thumbnail + Nombre + Fecha */}
                  <div className='flex cursor-pointer items-center gap-4'>
                    {/* Thumbnail: Ícono/preview del archivo (36px = size-9) */}
                    <Thumbnail
                      type={file.type}
                      extension={file.extension}
                      url={file.url}
                      className="size-9 min-w-9"
                    />
                    
                    {/* Nombre del archivo con line-clamp-1 (una línea) */}
                    <div className='subtitle-2 line-clamp-1 text-light-100'>
                      {file.name}
                    </div>

                    {/* Fecha de creación formateada */}
                    <FormattedDateTime
                      date={file.$createdAt}
                      className='caption line-clamp-1 text-light-200'
                    />
                  </div>
                </li>)
            ) : (
              // Mensaje si no hay resultados
              <p className='empty-result'>
                No files found.
              </p>
            )}
          </ul>
        )}
      </div>
    </div>
  )
}

export default Search
