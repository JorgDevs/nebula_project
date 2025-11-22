/* eslint-disable no-unused-vars */
// 🔹 Desactiva la regla de ESLint que marca variables o tipos no utilizados.
//   Esto es útil porque en archivos de tipos puede haber interfaces que se
//   usan indirectamente o más adelante en el proyecto.

// ============================================================================
//  TIPOS Y PROPIEDADES GLOBALES PARA EL PROYECTO NÉBULA
//  Este archivo define estructuras de datos (interfaces y tipos) que se usan
//  en múltiples componentes y funciones para mantener un tipado fuerte.
// ============================================================================

// 🔸 Tipo que define las categorías posibles de archivos manejados por la app.
declare type FileType = "document" | "image" | "video" | "audio" | "other";

// 🔸 Estructura para representar una acción del usuario (por ejemplo, renombrar,
//   eliminar, compartir, etc.). Cada acción tiene un texto visible, un ícono y un valor interno.
declare interface ActionType {
  label: string; // Texto visible de la acción
  icon: string;  // Ruta o nombre del ícono
  value: string; // Valor único o identificador de la acción
}

// 🔸 Props que reciben los componentes de servidor de Next.js cuando usan
//   rutas dinámicas (params) o parámetros de búsqueda (searchParams).
//   Son promesas porque Next.js las resuelve de forma asíncrona.
declare interface SearchParamProps {
  params?: Promise<SegmentParams>; // Parámetros dinámicos de la URL (por ejemplo /files/[id])
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>; // Query strings (?sort=date)
}

// 🔸 Datos requeridos para subir un archivo al servidor o a Appwrite.
declare interface UploadFileProps {
  file: File;          // Archivo real que se desea subir
  ownerId: string;     // ID del usuario propietario del archivo
  accountId: string;   // ID del documento del usuario en Appwrite
  path: string;        // Ruta o carpeta dentro del almacenamiento (bucket)
}

// 🔸 Argumentos usados por la función getFiles() para obtener archivos
//   desde Appwrite. Permite filtrar, buscar, ordenar y limitar resultados.
declare interface GetFilesProps {
  types: FileType[];    // Tipos de archivo que se desean obtener (e.g. ["image", "video"])
  searchText?: string;  // Texto a buscar dentro del nombre del archivo
  sort?: string;        // Ordenamiento (por fecha, nombre, etc.)
  limit?: number;       // Límite de archivos a devolver
}

// 🔸 Datos requeridos para renombrar un archivo ya existente.
declare interface RenameFileProps {
  fileId: string;      // ID del archivo en la base de datos
  name: string;        // Nuevo nombre
  extension: string;   // Extensión del archivo (.png, .pdf, etc.)
  path: string;        // Ruta actual del archivo dentro del bucket
}

// 🔸 Datos necesarios para actualizar los usuarios con los que un archivo se comparte.
declare interface UpdateFileUsersProps {
  fileId: string;     // ID del archivo que se quiere actualizar
  emails: string[];   // Lista de correos electrónicos con acceso al archivo
  path: string;       // Ruta actual del archivo dentro del bucket
}

// 🔸 Datos necesarios para eliminar un archivo tanto del bucket como de la base de datos.
declare interface DeleteFileProps {
  fileId: string;       // ID del archivo en la base de datos
  bucketFileId: string; // ID interno del archivo en el bucket de Appwrite
  path: string;         // Ruta actual del archivo
}

// 🔸 Props que recibe el componente de subida de archivos (FileUploader).
declare interface FileUploaderProps {
  ownerId: string;        // ID del usuario que sube el archivo
  accountId: string;      // ID de la cuenta o documento del usuario
  className?: string;     // Clase opcional para personalizar estilos
}

// 🔸 Props para la navegación móvil: muestra el usuario y sus datos básicos.
declare interface MobileNavigationProps {
  ownerId: string;    // ID del usuario
  accountId: string;  // ID de la cuenta
  fullName: string;   // Nombre completo del usuario
  avatar: string;     // URL del avatar o imagen de perfil
  email: string;      // Correo electrónico del usuario
}

// 🔸 Props que recibe la barra lateral (sidebar) del panel de control.
declare interface SidebarProps {
  fullName: string;   // Nombre del usuario
  avatar: string;     // Imagen o avatar del usuario
  email: string;      // Correo electrónico del usuario
}

// 🔸 Props para el componente Thumbnail (vista previa del archivo).
declare interface ThumbnailProps {
  type: string;             // Tipo de archivo (image, video, etc.)
  extension: string;        // Extensión del archivo (.jpg, .mp4, etc.)
  url: string;              // Enlace público del archivo
  className?: string;       // Clases opcionales de estilo
  imageClassName?: string;  // Clases específicas para la imagen
}

// 🔸 Props para el componente ShareInput (campo de compartir archivos).
declare interface ShareInputProps {
  file: Models.Document;                             // Archivo que se desea compartir
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void; // Función que se ejecuta cuando el input cambia
  onRemove: (email: string) => void;                 // Función que se ejecuta al quitar un email compartido
}
