/**
 * Dashboard: app/(root)/page.tsx
 *
 * Página principal del dashboard (ruta raíz autenticada).
 * Muestra un resumen visual del uso de almacenamiento y la lista de archivos recientes subidos.
 *
 * Flujo de datos:
 * 1. Server component (async) que ejecuta dos server actions en paralelo:
 *    - getFiles({ types: [], limit: 10 }) → Obtiene últimos 10 archivos
 *    - getTotalSpaceUsed() → Calcula espacio total utilizado
 * 2. Calcula resumen de uso por tipo de archivo (documents, images, videos, audio, others)
 * 3. Renderiza dos secciones:
 *    - Chart: Gráfico radial con uso de almacenamiento
 *    - Summary cards: Cards de cada tipo de archivo con tamaño y fecha
 *    - Recent files: Lista de archivos recientes con acciones (rename, share, delete, download)
 *
 * Notas:
 * - Los archivos recientes son links que abren la URL del archivo en nueva pestaña
 * - Cada archivo tiene un ActionDropdown para operaciones rápidas
 * - El componente usa Promise.all() para optimizar requests paralelos
 * - No usa 'use client', es un async server component
 * - getUsageSummary(totalSpace) transforma los datos crudos en cards con metadata
 */

import React from 'react'
import Image from "next/image";
import Link from "next/link";
import { Models } from "node-appwrite";

import ActionDropdown from "@/components/ActionDropdown";
import { Chart } from "@/components/Chart";
import { FormattedDateTime } from "@/components/FormattedDateTime";
import { Thumbnail } from "@/components/Thumbnail";
import { Separator } from "@/components/ui/separator";
import { convertFileSize, getUsageSummary } from "@/lib/utils";
import { getFiles, getTotalSpaceUsed } from '@/lib/actions/file.action';

/**
 * Dashboard Component
 *
 * @returns {Promise<JSX.Element>} Elemento JSX renderizado del dashboard
 *
 * Flujo:
 * 1. Ejecuta getFiles y getTotalSpaceUsed en paralelo con Promise.all
 * 2. Calcula usageSummary transformando totalSpace
 * 3. Renderiza Chart + Summary cards + Recent files list
 */
const Dashboard = async () => {
  // Ejecutar dos server actions en paralelo para optimizar performance
  // getFiles retorna últimos 10 archivos ordenados por fecha
  // getTotalSpaceUsed retorna objeto con { used, total } del usuario actual
  const [files, totalSpace] = await Promise.all([
    getFiles({ types: [], limit: 10 }),
    getTotalSpaceUsed(),
  ]);

  // Transformar totalSpace en array de summary cards (documents, images, videos, audio, others)
  // Cada item contiene: title, size, latestDate, icon, url
  // getUsageSummary calcula estadísticas por tipo de archivo
  const usageSummary = getUsageSummary(totalSpace);


  return (
    <div className='dashboard-container'>
      {/* Sección 1: Gráfico de almacenamiento y resumen por tipo */}
      <section>
        {/* Chart: Gráfico radial mostrando porcentaje de uso (used/total) */}
        <Chart used={totalSpace.used} />

        {/* Summary cards: Mapea cada tipo de archivo (documents, images, videos, audio, others)
            Cada card es un Link que filtra esa categoría en app/(root)/[type]/page.tsx */}
        <ul className="dashboard-summary-list">
          {usageSummary.map((summary) => (
            <Link
              href={summary.url}
              key={summary.title}
              className="dashboard-summary-card"
            >
              <div className="space-y-4">
                <div className="flex justify-between gap-3">
                  {/* Ícono del tipo de archivo (document.svg, image.svg, etc.) */}
                  <Image
                    src={summary.icon}
                    width={100}
                    height={100}
                    alt="uploaded image"
                    className="summary-type-icon"
                  />
                  {/* Tamaño total en formato legible (MB, GB, etc.) */}
                  <h4 className="summary-type-size">
                    {convertFileSize(summary.size) || 0}
                  </h4>
                </div>

                {/* Título del tipo (Documents, Images, Videos, Audio, Other) */}
                <h5 className="summary-type-title">{summary.title}</h5>
                <Separator className="bg-light-400" />
                
                {/* Fecha del archivo más reciente de este tipo */}
                <FormattedDateTime
                  date={summary.latestDate}
                  className="text-center"
                />
              </div>
            </Link>
          ))}
        </ul>
      </section>

      {/* Sección 2: Lista de archivos recientes subidos (últimos 10) */}
      <section className="dashboard-recent-files">
        <h2 className="h3 xl:h2 text-light-100">Recent files uploaded</h2>
        {files.documents.length > 0 ? (
          <ul className="mt-5 flex flex-col gap-5">
            {/* Mapea cada archivo reciente y renderiza fila con:
                - Thumbnail (ícono/preview)
                - Nombre + fecha de creación
                - ActionDropdown (menu de acciones: rename, share, delete, download, details) */}
            {files.documents.map((file: Models.Document) => (
              <Link
                href={file.url}
                target="_blank"
                className="flex items-center gap-3"
                key={file.$id}
              >
                {/* Thumbnail: Muestra ícono del tipo de archivo o preview del video/imagen */}
                <Thumbnail
                  type={file.type}
                  extension={file.extension}
                  url={file.url}
                />

                <div className="recent-file-details">
                  <div className="flex flex-col gap-1">
                    {/* Nombre del archivo */}
                    <p className="recent-file-name">{file.name}</p>
                    {/* Fecha de creación formateada */}
                    <FormattedDateTime
                      date={file.$createdAt}
                      className="caption"
                    />
                  </div>
                  {/* Menu desplegable de acciones del archivo */}
                  <ActionDropdown file={file} />
                </div>
              </Link>
            ))}
          </ul>
        ) : (
          /* Mensaje vacío si no hay archivos subidos */
          <p className="empty-list">No files uploaded</p>
        )}
      </section>
    </div>
  )
}

export default Dashboard
