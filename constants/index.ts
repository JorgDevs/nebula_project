/**
 * CONSTANTS - Centralized configuration and data for the Nebula application
 * 
 * Este archivo contiene todas las constantes globales utilizadas en la aplicación:
 * - Elementos de navegación
 * - Acciones disponibles en archivos
 * - Criterios de ordenamiento
 * - URLs de placeholders
 * - Límites de tamaño de archivo
 * 
 * Uso: Importar las constantes necesarias en componentes o funciones
 * Ejemplo: import { navItems, MAX_FILE_SIZE } from "@/constants"
 */

/**
 * navItems
 * 
 * Array de objetos que definen los elementos del menú de navegación principal.
 * Se utiliza en la barra lateral (Sidebar) y navegación móvil (MobileNavigation).
 * 
 * Estructura de cada item:
 * - name (string): Nombre mostrado en la UI
 * - icon (string): Ruta relativa del ícono SVG en /public/assets/icons/
 * - url (string): Ruta de navegación (Next.js router)
 * 
 * Rutas disponibles:
 * - "/" : Dashboard (página principal con resumen de almacenamiento)
 * - "/documents" : Documentos (PDF, DOCX, TXT, etc.)
 * - "/images" : Imágenes (JPG, PNG, GIF, etc.)
 * - "/media" : Videos y audio (MP4, MP3, etc.)
 * - "/others" : Otros tipos de archivo
 */
export const navItems = [
  {
    name: "Dashboard",
    icon: "/assets/icons/dashboard.svg",
    url: "/",
  },
  {
    name: "Documents",
    icon: "/assets/icons/documents.svg",
    url: "/documents",
  },
  {
    name: "Images",
    icon: "/assets/icons/images.svg",
    url: "/images",
  },
  {
    name: "Media",
    icon: "/assets/icons/video.svg",
    url: "/media",
  },
  {
    name: "Others",
    icon: "/assets/icons/others.svg",
    url: "/others",
  },
];

/**
 * actionsDropdownItems
 * 
 * Array de objetos que definen las acciones disponibles para cada archivo.
 * Se renderiza en un menú dropdown (ActionsDropdown) cuando el usuario hace click
 * en el ícono de tres puntos (dots) en una tarjeta de archivo.
 * 
 * Estructura de cada acción:
 * - label (string): Texto mostrado en el menú
 * - icon (string): Ruta del ícono SVG
 * - value (string): Identificador único de la acción (usado para distinguir qué acción se ejecutó)
 * 
 * Acciones disponibles:
 * - "rename" : Renombrar archivo
 * - "details" : Ver detalles del archivo (modal con información)
 * - "share" : Compartir archivo con otros usuarios (agregar emails)
 * - "download" : Descargar el archivo a la computadora local
 * - "delete" : Eliminar el archivo (con confirmación)
 * 
 * Uso en componentes: Componentes como ActionsDropdown.tsx iteran sobre este array
 * para renderizar el menú y capturar qué acción fue seleccionada.
 */
export const actionsDropdownItems = [
  {
    label: "Rename",
    icon: "/assets/icons/edit.svg",
    value: "rename",
  },
  {
    label: "Details",
    icon: "/assets/icons/info.svg",
    value: "details",
  },
  {
    label: "Share",
    icon: "/assets/icons/share.svg",
    value: "share",
  },
  {
    label: "Download",
    icon: "/assets/icons/download.svg",
    value: "download",
  },
  {
    label: "Delete",
    icon: "/assets/icons/delete.svg",
    value: "delete",
  },
];

/**
 * sortTypes
 * 
 * Array de objetos que definen los criterios de ordenamiento para la lista de archivos.
 * Se utiliza en el componente Sort.tsx para poblar un selector dropdown.
 * Al seleccionar un criterio, se agrega el parámetro ?sort=<value> a la URL,
 * que es leído por las páginas para ordenar la lista de archivos en backend.
 * 
 * Estructura de cada criterio:
 * - label (string): Texto mostrado en el selector (ej: "Date created (newest)")
 * - value (string): Identificador usado en la URL y en queries de Appwrite
 * 
 * Criterios disponibles (6 opciones):
 * - "$createdAt-desc" : Fecha creación descendente (más recientes primero) - OPCIÓN POR DEFECTO
 * - "$createdAt-asc"  : Fecha creación ascendente (más antiguos primero)
 * - "name-asc"        : Nombre alfabético (A-Z)
 * - "name-desc"       : Nombre alfabético inverso (Z-A)
 * - "size-desc"       : Tamaño descendente (archivos más grandes primero)
 * - "size-asc"        : Tamaño ascendente (archivos más pequeños primero)
 * 
 * Nota: El valor "$createdAt-desc" es el primer elemento y actúa como valor por defecto
 * en el componente Sort.tsx (defaultValue={sortTypes[0].value})
 */
export const sortTypes = [
  {
    label: "Date created (newest)",
    value: "$createdAt-desc",
  },
  {
    label: "Created Date (oldest)",
    value: "$createdAt-asc",
  },
  {
    label: "Name (A-Z)",
    value: "name-asc",
  },
  {
    label: "Name (Z-A)",
    value: "name-desc",
  },
  {
    label: "Size (Highest)",
    value: "size-desc",
  },
  {
    label: "Size (Lowest)",
    value: "size-asc",
  },
];

/**
 * avatarPlaceholderUrl
 * 
 * URL de una imagen de avatar/perfil placeholder/por defecto.
 * Se utiliza cuando:
 * - Un usuario nuevo se registra sin foto de perfil
 * - No se puede cargar la foto de perfil del usuario
 * - Se necesita un fallback visual en la UI
 * 
 * Origen: Imagen alojada en Freepik (servicio externo de imágenes)
 * Tipo: Imagen 3D de persona con lentes de sol
 * 
 * Usado en: Componentes de Sidebar, Headers, User Info, etc.
 * 
 * Nota: Esta URL es externa, depende de la disponibilidad de Freepik.
 * Si cambia o desaparece, considerar alojar una imagen local en /public/assets/images/
 */
export const avatarPlaceholderUrl =
  "https://img.freepik.com/free-psd/3d-illustration-person-with-sunglasses_23-2149436188.jpg";

/**
 * MAX_FILE_SIZE
 * 
 * Tamaño máximo permitido para subir archivos.
 * Expresado en bytes: 50 * 1024 * 1024 = 52,428,800 bytes = 50 MB
 * 
 * Uso:
 * - Validación en el cliente (FileUploader.tsx): Verificar antes de subir
 * - Validación en el servidor: Rechazar uploads que excedan este límite
 * - Feedback al usuario: Mostrar mensaje si intenta subir archivo más grande
 * 
 * Nota: Este límite es independiente del almacenamiento total del usuario (2GB)
 * que se calcula/valida en backend y se muestra en el Dashboard.
 * 
 * Ejemplo de uso en validación:
 * if (file.size > MAX_FILE_SIZE) {
 *   toast({ title: "Error", description: "Archivo demasiado grande (máx 50MB)" })
 * }
 */
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
