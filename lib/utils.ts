import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utilities shared across the app
 *
 * Este archivo contiene helpers pequeños y puros utilizados en UI y lógicas
 * de negocio (formatos, conversiones, mapeo de iconos y construcción de URLs).
 * Mantenerlos puros y ligeros facilita el testing y la re-uso.
 */

/**
 * cn
 *
 * Combinador de clases CSS basado en `clsx` + `tailwind-merge`.
 * - Inputs: lista de valores de clase (strings, objetos, arrays)
 * - Output: string con clases combinadas y mergeadas para Tailwind (evita clases duplicadas/contradictorias)
 *
 * Uso: Siempre que armes clase condicionales en componentes React.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * parseStringify
 *
 * Serializa y deserializa un valor usando JSON para quitar referencias ciclicas
 * y normalizar tipos (útil para pasar datos a través de server actions o
 * para clonar objetos simples).
 *
 * Nota: No es adecuado para valores que contienen funciones, Dates o tipos
 * complejos que no sean JSON-serializables.
 */
export const parseStringify = (value: unknown) =>
  JSON.parse(JSON.stringify(value));

/**
 * convertFileToUrl
 *
 * Crea una URL local (object URL) para mostrar una vista previa de un `File`
 * seleccionado por el usuario sin subirlo al servidor.
 * - Input: objeto `File` del browser
 * - Output: URL usable en `src` de un <img> o <video>
 *
 * Importante: liberar la URL con `URL.revokeObjectURL(url)` cuando ya no se use
 * si el componente maneja muchas vistas previas para evitar fugas.
 */
export const convertFileToUrl = (file: File) => URL.createObjectURL(file);

/**
 * convertFileSize
 *
 * Convierte un tamaño en bytes a una cadena legible (Bytes, KB, MB, GB).
 * - sizeInBytes: número de bytes
 * - digits: digitos decimales (por defecto 1)
 *
 * Cubre los casos comunes y devuelve siempre un string human-friendly.
 */
export const convertFileSize = (sizeInBytes: number, digits?: number) => {
  if (sizeInBytes < 1024) {
    return sizeInBytes + " Bytes"; // Menos de 1 KB
  } else if (sizeInBytes < 1024 * 1024) {
    const sizeInKB = sizeInBytes / 1024;
    return sizeInKB.toFixed(digits ?? 1) + " KB"; // Menos de 1 MB
  } else if (sizeInBytes < 1024 * 1024 * 1024) {
    const sizeInMB = sizeInBytes / (1024 * 1024);
    return sizeInMB.toFixed(digits ?? 1) + " MB"; // Menos de 1 GB
  } else {
    const sizeInGB = sizeInBytes / (1024 * 1024 * 1024);
    return sizeInGB.toFixed(digits ?? 1) + " GB"; // 1 GB o más
  }
};

/**
 * calculatePercentage
 *
 * Calcula qué porcentaje representa `sizeInBytes` respecto al límite del
 * plan (en este proyecto se considera 2GB). Devuelve un número con 2 decimales.
 */
export const calculatePercentage = (sizeInBytes: number) => {
  const totalSizeInBytes = 2 * 1024 * 1024 * 1024; // 2GB en bytes
  const percentage = (sizeInBytes / totalSizeInBytes) * 100;
  return Number(percentage.toFixed(2));
};

/**
 * getFileType
 *
 * Determina el tipo general de archivo (document, image, video, audio, other)
 * a partir del nombre de archivo (extensión). Retorna un objeto { type, extension }.
 *
 * Edge cases:
 * - Si no hay extensión devuelve { type: 'other', extension: '' }
 * - La comparación se hace en minúsculas
 */
export const getFileType = (fileName: string) => {
  const extension = fileName.split(".").pop()?.toLowerCase();

  if (!extension) return { type: "other", extension: "" };

  const documentExtensions = [
    "pdf",
    "doc",
    "docx",
    "txt",
    "xls",
    "xlsx",
    "csv",
    "rtf",
    "ods",
    "ppt",
    "odp",
    "md",
    "html",
    "htm",
    "epub",
    "pages",
    "fig",
    "psd",
    "ai",
    "indd",
    "xd",
    "sketch",
    "afdesign",
    "afphoto",
    "afphoto",
  ];
  const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "svg", "webp"];
  const videoExtensions = ["mp4", "avi", "mov", "mkv", "webm"];
  const audioExtensions = ["mp3", "wav", "ogg", "flac"];

  if (documentExtensions.includes(extension))
    return { type: "document", extension };
  if (imageExtensions.includes(extension)) return { type: "image", extension };
  if (videoExtensions.includes(extension)) return { type: "video", extension };
  if (audioExtensions.includes(extension)) return { type: "audio", extension };

  return { type: "other", extension };
};

/**
 * formatDateTime
 *
 * Formatea una cadena ISO en una representación corta legible por humanos.
 * - Si `isoString` es null/undefined retorna un guion largo "—"
 * - Ejemplo de salida: "3:05pm, 21 Jan"
 */
export const formatDateTime = (isoString: string | null | undefined) => {
  if (!isoString) return "—";

  const date = new Date(isoString);

  // Obtener horas y minutos, y convertir a formato 12h
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const period = hours >= 12 ? "pm" : "am";

  // Convertir a 12-hour format
  hours = hours % 12 || 12;

  const time = `${hours}:${minutes.toString().padStart(2, "0")}${period}`;
  const day = date.getDate();
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = monthNames[date.getMonth()];

  return `${time}, ${day} ${month}`;
};

/**
 * getFileIcon
 *
 * Mapea la extensión o tipo del archivo a un icono SVG local en `/public/assets/icons`.
 * - Primero intenta una coincidencia por `extension`
 * - Si no hay match por extensión, usa `type` (image/document/video/audio/other)
 *
 * Mantener este mapeo actualizado cuando se añadan nuevos tipos de archivos.
 */
export const getFileIcon = (
  extension: string | undefined,
  type: FileType | string,
) => {
  switch (extension) {
    // Documentos
    case "pdf":
      return "/assets/icons/file-pdf.svg";
    case "doc":
      return "/assets/icons/file-doc.svg";
    case "docx":
      return "/assets/icons/file-docx.svg";
    case "csv":
      return "/assets/icons/file-csv.svg";
    case "txt":
      return "/assets/icons/file-txt.svg";
    case "xls":
    case "xlsx":
      return "/assets/icons/file-document.svg";
    // Imagenes
    case "svg":
      return "/assets/icons/file-image.svg";
    // Videos
    case "mkv":
    case "mov":
    case "avi":
    case "wmv":
    case "mp4":
    case "flv":
    case "webm":
    case "m4v":
    case "3gp":
      return "/assets/icons/file-video.svg";
    // Audio
    case "mp3":
    case "mpeg":
    case "wav":
    case "aac":
    case "flac":
    case "ogg":
    case "wma":
    case "m4a":
    case "aiff":
    case "alac":
      return "/assets/icons/file-audio.svg";

    default:
      switch (type) {
        case "image":
          return "/assets/icons/file-image.svg";
        case "document":
          return "/assets/icons/file-document.svg";
        case "video":
          return "/assets/icons/file-video.svg";
        case "audio":
          return "/assets/icons/file-audio.svg";
        default:
          return "/assets/icons/file-other.svg";
      }
  }
};

// APPWRITE URL UTILS
// Construye URLs públicas para vista y descarga de archivos en Appwrite.
// Nota: Estas funciones dependen de las env vars NEXT_PUBLIC_APPWRITE_*.
export const constructFileUrl = (bucketFileId: string) => {
  return `${process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${process.env.NEXT_PUBLIC_APPWRITE_BUCKET}/files/${bucketFileId}/view?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT}`;
};

export const constructDownloadUrl = (bucketFileId: string) => {
  return `${process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${process.env.NEXT_PUBLIC_APPWRITE_BUCKET}/files/${bucketFileId}/download?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT}`;
};

/**
 * getUsageSummary
 *
 * Construye la estructura usada por el dashboard para mostrar resumen de uso
 * por categoría. `totalSpace` normalmente proviene de `getTotalSpaceUsed()`.
 *
 * Retorna un array con objetos { title, size, latestDate, icon, url }
 */
export const getUsageSummary = (totalSpace: any) => {
  return [
    {
      title: "Documents",
      size: totalSpace.document.size,
      latestDate: totalSpace.document.latestDate,
      icon: "/assets/icons/file-document-light.svg",
      url: "/documents",
    },
    {
      title: "Images",
      size: totalSpace.image.size,
      latestDate: totalSpace.image.latestDate,
      icon: "/assets/icons/file-image-light.svg",
      url: "/images",
    },
    {
      title: "Media",
      size: totalSpace.video.size + totalSpace.audio.size,
      latestDate:
        totalSpace.video.latestDate > totalSpace.audio.latestDate
          ? totalSpace.video.latestDate
          : totalSpace.audio.latestDate,
      icon: "/assets/icons/file-video-light.svg",
      url: "/media",
    },
    {
      title: "Others",
      size: totalSpace.other.size,
      latestDate: totalSpace.other.latestDate,
      icon: "/assets/icons/file-other-light.svg",
      url: "/others",
    },
  ];
};

/**
 * getFileTypesParams
 *
 * Traduce la ruta/segmento a los tipos internos esperados por las consultas
 * (por ejemplo: "media" => ["video","audio"]).
 */
export const getFileTypesParams = (type: string) => {
  switch (type) {
    case "documents":
      return ["document"];
    case "images":
      return ["image"];
    case "media":
      return ["video", "audio"];
    case "others":
      return ["other"];
    default:
      return ["document"];
  }
};
