/**
 * Card: components/Card.tsx
 *
 * Componente de tarjeta de archivo en formato grid.
 * Utilizado en el dashboard para mostrar archivos en vista de galería.
 *
 * Estructura:
 * - Top: Thumbnail + ActionDropdown (alineados a izquierda y derecha)
 * - Middle: Tamaño del archivo (alineado a derecha)
 * - Bottom: Nombre, fecha de creación, propietario (alineado a izquierda)
 *
 * Props:
 * - file: Models.Document - Documento del archivo de Appwrite con propiedades:
 *   - $id, name, type, extension, size, url, $createdAt
 *   - owner: { fullName } - Información del propietario
 *
 * Notas:
 * - El Link abre la URL del archivo en nueva pestaña (target="_blank")
 * - El Thumbnail tiene tamaño customizado (!size-20, !size-11 para imagen)
 * - El nombre y propietario tienen line-clamp para evitar overflow en grillas
 * - El ActionDropdown permite rename, share, delete, download, details
 * - Este componente es presentacional (solo recibe props, sin estado)
 */

import { Models } from "node-appwrite";
import Link from "next/link";
import Thumbnail from "@/components/Thumbnail";
import { convertFileSize } from "@/lib/utils";
import FormattedDateTime from "@/components/FormattedDateTime";
import ActionDropdown from "@/components/ActionDropdown";

/**
 * Card Component
 *
 * @param {Object} props - Props del componente
 * @param {Models.Document} props.file - Documento del archivo a mostrar
 * @returns {JSX.Element} Card visual del archivo con thumbnail, acciones y metadata
 *
 * Flujo:
 * 1. Link envuelve la tarjeta (abre URL del archivo en nueva pestaña)
 * 2. Top section: Thumbnail + ActionDropdown alineados (izquierda/derecha)
 * 3. Size display: Tamaño formateado (MB, GB, etc.)
 * 4. Details section: Nombre (line-clamp-1) + Fecha + Propietario
 */
const Card = ({ file }: { file: Models.Document }) => {
  return (
    // Link que envuelve toda la tarjeta, abre archivo en nueva pestaña
    <Link href={file.url} target="_blank" className="file-card">
      {/* Sección superior: Thumbnail + ActionDropdown alineados (izquierda/derecha) */}
      <div className="flex justify-between">
        {/* Thumbnail: Ícono/preview del archivo con tamaño customizado
            - !size-20: Contenedor de 80px (5rem)
            - imageClassName="!size-11": Imagen interna de 44px (2.75rem) */}
        <Thumbnail
          type={file.type}
          extension={file.extension}
          url={file.url}
          className="!size-20"
          imageClassName="!size-11"
        />

        {/* Sección derecha: ActionDropdown + Tamaño del archivo (flex column)
            Alineados al final (justify-between) para separar acciones de tamaño */}
        <div className="flex flex-col items-end justify-between">
          {/* Menu de acciones: rename, share, delete, download, details */}
          <ActionDropdown file={file} />
          {/* Tamaño formateado (convertFileSize: 1024 bytes → "1 KB", etc.) */}
          <p className="body-1">{convertFileSize(file.size)}</p>
        </div>
      </div>

      {/* Sección inferior: Detalles del archivo */}
      <div className="file-card-details">
        {/* Nombre del archivo con line-clamp-1 (máximo 1 línea, truncado con ...) */}
        <p className="subtitle-2 line-clamp-1">{file.name}</p>
        {/* Fecha de creación formateada (e.g., "Nov 11, 2025 3:45 PM") */}
        <FormattedDateTime
          date={file.$createdAt}
          className="body-2 text-light-100"
        />
        {/* Propietario del archivo con line-clamp-1
            file.owner es un objeto con propiedades como fullName */}
        <p className="caption line-clamp-1 text-light-200">
          By: {file.owner.fullName}
        </p>
      </div>
    </Link>
  );
};
export default Card;