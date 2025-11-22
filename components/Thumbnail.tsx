/**
 * Thumbnail: components/Thumbnail.tsx
 *
 * Componente que renderiza un thumbnail (ícono o preview) de un archivo.
 * Utilizado en Card, Search, FileUploader y otras UI para mostrar representación visual del archivo.
 *
 * Lógica:
 * - Si type === "image" y extension !== "svg" → mostrar preview de la imagen (url)
 * - Si no es imagen o es SVG → mostrar ícono del tipo de archivo (getFileIcon)
 * - getFileIcon(extension, type) retorna ruta del ícono correspondiente
 *
 * Props customización:
 * - className: clases de la figure (tamaño, spacing, etc.)
 * - imageClassName: clases del Image (tamaño, object-fit, etc.)
 * - Default size: size-8 (32px)
 *
 * Notas:
 * - SVG files no se renderizan como preview (tratan como icons)
 * - Usa Next.js Image component (optimización automática)
 * - Componente presentacional (sin estado, solo props)
 * - Usa cn() utility para merge de clases Tailwind
 */

import React from "react";
import Image from "next/image";
import { cn, getFileIcon } from "@/lib/utils";

/**
 * Props interface para Thumbnail component
 * @property {string} type - Tipo de archivo: "image", "document", "video", "audio", "other"
 * @property {string} extension - Extensión del archivo: "pdf", "jpg", "mp4", "txt", etc.
 * @property {string} [url] - URL de la imagen (usado si type=image y extension!=svg)
 * @property {string} [imageClassName] - Clases Tailwind para el Image element
 * @property {string} [className] - Clases Tailwind para el figure wrapper
 */
interface Props {
  type: string;
  extension: string;
  url?: string;
  imageClassName?: string;
  className?: string;
}

/**
 * Thumbnail Component
 *
 * @param {Props} props - Props del componente
 * @returns {JSX.Element} Figure con Image renderizando preview o ícono del archivo
 *
 * Flujo:
 * 1. Verificar si es imagen: type === "image" && extension !== "svg"
 * 2. Si es imagen → render url (preview); Si no → render getFileIcon() (ícono)
 * 3. Aplicar clases: cn merge de className + imageClassName + responsive classes
 * 4. Si es imagen → aplicar clase "thumbnail-image" para estilos adicionales
 */
export const Thumbnail = ({
  type,
  extension,
  url = "",
  imageClassName,
  className,
}: Props) => {
  // Determinar si debe mostrar preview de imagen o ícono del tipo
  // SVG files tratan como iconos (no como imagen preview)
  const isImage = type === "image" && extension !== "svg";

  return (
    // Figure wrapper con clases personalizables
    <figure className={cn("thumbnail", className)}>
      {/* Next.js Image component:
          - src: URL de preview si es imagen, sino ícono del tipo
          - alt: thumbnail (accesibilidad)
          - width/height: 100x100 (Next.js optimiza tamaño real con sizes)
          - className: merge de clases (size-8 default, imageClassName override, thumbnail-image si imagen)
          - object-contain: mantiene aspect ratio sin crop
      */}
      <Image
        src={isImage ? url : getFileIcon(extension, type)}
        alt="thumbnail"
        width={100}
        height={100}
        className={cn(
          "size-8 object-contain",
          imageClassName,
          isImage && "thumbnail-image",
        )}
      />
    </figure>
  );
};
export default Thumbnail;