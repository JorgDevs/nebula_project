/**
 * FILE ACTIONS - Server-side functions for file management
 * 
 * Ubicación: lib/actions/file.action.ts
 * Directiva: "use server" - Todas las funciones se ejecutan en el servidor
 * 
 * Este archivo centraliza todas las operaciones de archivos:
 * - Subir archivos (uploadFile)
 * - Obtener listado de archivos con filtros (getFiles)
 * - Renombrar archivos (renameFile)
 * - Compartir archivos con otros usuarios (updateFileUsers)
 * - Eliminar archivos (deleteFile)
 * - Calcular espacio total utilizado (getTotalSpaceUsed)
 * 
 * Dependencias principales:
 * - Appwrite: Storage (para archivos) y Databases (para documentos de metadatos)
 * - lib/utils: Funciones utilitarias (parseStringify, constructFileUrl, etc.)
 * - lib/appwrite: Clientes de Appwrite (admin y sesión)
 * 
 * Notas de seguridad:
 * - Funciones del servidor - validar siempre con getCurrentUser()
 * - createAdminClient() - usa API key del servidor (operaciones privilegiadas)
 * - createSessionClient() - usa sesión del usuario (operaciones del usuario actual)
 */

"use server";

import { createAdminClient, createSessionClient } from "@/lib/appwrite";
import { InputFile } from "node-appwrite/file";
import { appwriteConfig } from "@/lib/appwrite/config";
import { ID, Models, Query } from "node-appwrite";
import { constructFileUrl, getFileType, parseStringify } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/actions/user.actions";

/**
 * handleError
 * 
 * Función auxiliar para manejo centralizado de errores.
 * 
 * @param error - El objeto error capturado
 * @param message - Mensaje descriptivo del error
 * 
 * Comportamiento: Registra el error en consola y lo relanza
 * Nota: En producción, considerar enviar a servicio de logging (Sentry, LogRocket, etc.)
 */
const handleError = (error: unknown, message: string) => {
  console.log(error, message);
  throw error;
};

/**
 * uploadFile
 * 
 * Sube un archivo a Appwrite Storage y crea un documento de metadatos en la base de datos.
 * 
 * @param file - Objeto File del navegador con los datos del archivo
 * @param ownerId - ID del usuario propietario del archivo
 * @param accountId - ID de la cuenta de Appwrite del usuario
 * @param path - Ruta actual para revalidación del caché (Next.js)
 * 
 * Flujo de operación:
 * 1. Convierte el File a InputFile (formato Appwrite)
 * 2. Crea el archivo en Storage (appwriteConfig.bucketId)
 * 3. Obtiene tipo y extensión del archivo con getFileType()
 * 4. Construye metadatos del archivo (fileDocument)
 * 5. Crea documento en Databases con los metadatos
 * 6. Si falla la creación del documento, elimina el archivo del Storage
 * 7. Revalida el caché de Next.js para reflejar cambios
 * 
 * Retorna: Objeto del archivo creado o error si falla
 * 
 * Errores manejados:
 * - Fallo en subida a Storage: Se captura pero el documento no se crea
 * - Fallo en creación de documento: Se elimina el archivo del Storage automáticamente
 * 
 * Límite de tamaño: 50MB (MAX_FILE_SIZE en constants)
 */
export const uploadFile = async ({
  file,
  ownerId,
  accountId,
  path,
}: UploadFileProps) => {
  const { storage, databases } = await createAdminClient();

  try {
    // Convierte el File a InputFile (formato de Appwrite)
    const inputFile = InputFile.fromBuffer(file, file.name);

    // Sube el archivo a Storage y obtiene su ID único
    const bucketFile = await storage.createFile(
      appwriteConfig.bucketId,
      ID.unique(),
      inputFile,
    );

    // Construye el documento de metadatos del archivo
    const fileDocument = {
      type: getFileType(bucketFile.name).type, // Tipo detectado: document, image, video, audio, other
      name: bucketFile.name,
      url: constructFileUrl(bucketFile.$id), // URL pública del archivo en Appwrite
      extension: getFileType(bucketFile.name).extension,
      size: bucketFile.sizeOriginal, // Tamaño en bytes
      owner: ownerId, // ID del propietario
      accountId, // ID de la cuenta
      users: [], // Lista de usuarios con acceso compartido (inicialmente vacía)
      bucketFileId: bucketFile.$id, // Referencia al archivo en Storage
    };

    // Crea el documento en la base de datos
    const newFile = await databases
      .createDocument(
        appwriteConfig.databaseId,
        appwriteConfig.filesCollectionId,
        ID.unique(),
        fileDocument,
      )
      .catch(async (error: unknown) => {
        // Si falla la creación del documento, elimina el archivo del Storage
        await storage.deleteFile(appwriteConfig.bucketId, bucketFile.$id);
        handleError(error, "Failed to create file document");
      });

    // Revalida el caché de Next.js para actualizar las páginas
    revalidatePath(path);
    return parseStringify(newFile);
  } catch (error) {
    handleError(error, "Failed to upload file");
  }
};

/**
 * createQueries
 * 
 * Función auxiliar que construye un array de queries para Appwrite Database.
 * Usado por getFiles() para filtrar, buscar y ordenar archivos.
 * 
 * @param currentUser - Documento del usuario actual (para validación de propiedad/acceso)
 * @param types - Array de tipos de archivo a filtrar (documento, imagen, video, audio, otro)
 * @param searchText - Texto a buscar en el nombre del archivo
 * @param sort - Criterio de ordenamiento (ej: "$createdAt-desc", "name-asc")
 * @param limit - Límite máximo de resultados a devolver
 * 
 * Queries construidas:
 * 1. OR: El archivo es propiedad del usuario O el usuario está en la lista de compartidos
 * 2. Si hay types: Filtra por tipo (Query.equal)
 * 3. Si hay searchText: Busca coincidencias en el nombre (Query.contains)
 * 4. Si hay limit: Limita resultados (Query.limit)
 * 5. Si hay sort: Ordena por campo y dirección (Query.orderAsc o Query.orderDesc)
 * 
 * Retorna: Array de queries de Appwrite
 * 
 * Ejemplo: createQueries(user, ["image"], "foto", "size-desc", 10)
 * Resultado: "Archivos tipo imagen con 'foto' en el nombre, ordenados por tamaño descendente, máximo 10"
 */
const createQueries = (
  currentUser: Models.Document,
  types: string[],
  searchText: string,
  sort: string,
  limit?: number,
) => {
  // Query principal: archivos del usuario O archivos compartidos con el usuario
  const queries = [
    Query.or([
      Query.equal("owner", [currentUser.$id]),
      Query.contains("users", [currentUser.email]),
    ]),
  ];

  // Filtro por tipo de archivo
  if (types.length > 0) queries.push(Query.equal("type", types));
  
  // Búsqueda por nombre
  if (searchText) queries.push(Query.contains("name", searchText));
  
  // Límite de resultados
  if (limit) queries.push(Query.limit(limit));

  // Ordenamiento: extrae campo y dirección del sort (ej: "$createdAt-desc" -> ["$createdAt", "desc"])
  if (sort) {
    const [sortBy, orderBy] = sort.split("-");

    queries.push(
      orderBy === "asc" ? Query.orderAsc(sortBy) : Query.orderDesc(sortBy),
    );
  }

  return queries;
};



/**
 * getFiles
 * 
 * Obtiene una lista de archivos del usuario actual con filtros opcionales.
 * Devuelve archivos propios y archivos compartidos por otros usuarios.
 * 
 * @param types - Array de tipos a filtrar (ej: ["document", "image"])
 * @param searchText - Texto a buscar en nombres de archivo
 * @param sort - Criterio de ordenamiento (ej: "$createdAt-desc" por defecto)
 * @param limit - Máximo de resultados (para paginación)
 * 
 * Flujo:
 * 1. Valida que el usuario actual esté autenticado
 * 2. Construye queries de filtro usando createQueries()
 * 3. Consulta la base de datos
 * 4. Retorna el listado de archivos
 * 
 * Retorna: Objeto con array de documentos (files.documents) y cantidad total
 * 
 * Errores:
 * - Si el usuario no está autenticado, lanza error
 * - Si falla la consulta, se propaga el error
 */
export const getFiles = async ({
  types = [], 
  searchText = "", 
  sort = "$createdAt-desc", 
  limit  }:  GetFilesProps) => {
  const { databases } = await createAdminClient();

  try {
    // Obtiene el usuario actual (valida autenticación)
    const currentUser = await getCurrentUser();

    if (!currentUser) throw new Error("User not found");

    // Construye las queries de filtrado
    const queries = createQueries(currentUser, types, searchText, sort, limit);

    // Consulta la base de datos
    const files = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.filesCollectionId,
      queries,
    );

    console.log({ files });
    
    return parseStringify(files);
  } catch (error) {
    handleError(error, "Failed to get files");
  }
};

/**
 * renameFile
 * 
 * Renombra un archivo existente.
 * 
 * @param fileId - ID único del documento del archivo en la base de datos
 * @param name - Nuevo nombre (sin extensión)
 * @param extension - Extensión del archivo (sin punto)
 * @param path - Ruta actual para revalidación
 * 
 * Flujo:
 * 1. Construye el nuevo nombre completo: "${name}.${extension}"
 * 2. Actualiza el documento en la base de datos
 * 3. Revalida el caché de Next.js
 * 4. Retorna el archivo actualizado
 * 
 * Notas:
 * - Solo actualiza el metadato en la base de datos
 * - El archivo en Storage mantiene su nombre físico (bucketFileId no cambia)
 * - La URL del archivo sigue siendo válida (no depende del nombre)
 * 
 * Retorna: Documento actualizado
 */
export const renameFile = async ({
  fileId,
  name,
  extension,
  path,
}: RenameFileProps) => {
  const { databases } = await createAdminClient();

  try {
    // Construye el nombre completo con extensión
    const newName = `${name}.${extension}`;
    
    // Actualiza el documento en la base de datos
    const updatedFile = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.filesCollectionId,
      fileId,
      {
        name: newName,
      },
    );

    // Revalida el caché
    revalidatePath(path);
    return parseStringify(updatedFile);
  } catch (error) {
    handleError(error, "Failed to rename file");
  }
};

/**
 * updateFileUsers
 * 
 * Comparte un archivo con otros usuarios actualizando la lista de emails con acceso.
 * 
 * @param fileId - ID único del documento del archivo
 * @param emails - Array de direcciones de email de usuarios para compartir
 * @param path - Ruta actual para revalidación
 * 
 * Flujo:
 * 1. Actualiza el campo "users" del documento con la nueva lista de emails
 * 2. Revalida el caché de Next.js
 * 3. Retorna el archivo actualizado
 * 
 * Notas:
 * - Los usuarios compartidos pueden ver el archivo si iteran sobre Query.contains("users", email)
 * - La lista de emails reemplaza completamente la anterior (no suma, reemplaza)
 * 
 * Ejemplo: emails = ["usuario1@example.com", "usuario2@example.com"]
 * 
 * Retorna: Documento actualizado con la nueva lista de usuarios
 */
export const updateFileUsers = async ({
  fileId,
  emails,
  path,
}: UpdateFileUsersProps) => {
  const { databases } = await createAdminClient();

  try {
    // Actualiza la lista de usuarios con acceso al archivo
    const updatedFile = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.filesCollectionId,
      fileId,
      {
        users: emails,
      },
    );

    // Revalida el caché
    revalidatePath(path);
    return parseStringify(updatedFile);
  } catch (error) {
    handleError(error, "Failed to rename file");
  }
};

/**
 * deleteFile
 * 
 * Elimina un archivo de forma permanente (base de datos y storage).
 * 
 * @param fileId - ID único del documento en la base de datos
 * @param bucketFileId - ID único del archivo en Appwrite Storage
 * @param path - Ruta actual para revalidación
 * 
 * Flujo:
 * 1. Primero, elimina el documento de la base de datos
 * 2. Si la eliminación fue exitosa, elimina el archivo del Storage
 * 3. Revalida el caché de Next.js
 * 4. Retorna { status: "success" }
 * 
 * Notas:
 * - Dos operaciones separadas: primero DB, luego Storage
 * - Si falla la eliminación del documento, el archivo en Storage no se elimina
 * - Si falla la eliminación del Storage, el metadato ya desapareció (considera reintentos)
 * - No hay soft delete; la eliminación es permanente
 * 
 * Precaución: Solo el propietario debería poder eliminar (validar en componente/middleware)
 * 
 * Retorna: { status: "success" } si todo va bien
 */
export const deleteFile = async ({
  fileId,
  bucketFileId,
  path,
}: DeleteFileProps) => {
  const { databases, storage } = await createAdminClient();

  try {
    // Primero: Elimina el documento de la base de datos
    const deletedFile = await databases.deleteDocument(
      appwriteConfig.databaseId,
      appwriteConfig.filesCollectionId,
      fileId,
    );

    // Segundo: Si se eliminó exitosamente, elimina el archivo del Storage
    if (deletedFile) {
      await storage.deleteFile(appwriteConfig.bucketId, bucketFileId);
    }

    // Revalida el caché
    revalidatePath(path);
    return parseStringify({ status: "success" });
  } catch (error) {
    handleError(error, "Failed to rename file");
  }
};

/**
 * getTotalSpaceUsed
 * 
 * Calcula el espacio total de almacenamiento utilizado por el usuario actual.
 * Desglose por tipo de archivo (imagen, documento, video, audio, otro).
 * Se utiliza en el Dashboard para mostrar gráficos y progreso de almacenamiento.
 * 
 * Flujo:
 * 1. Valida que el usuario esté autenticado
 * 2. Obtiene todos los archivos propios del usuario
 * 3. Itera sobre cada archivo y suma tamaño por tipo
 * 4. Registra la fecha más reciente de actualización por tipo
 * 5. Calcula el espacio usado vs disponible (2GB total)
 * 
 * Retorna objeto con estructura:
 * {
 *   image: { size: number, latestDate: string },
 *   document: { size: number, latestDate: string },
 *   video: { size: number, latestDate: string },
 *   audio: { size: number, latestDate: string },
 *   other: { size: number, latestDate: string },
 *   used: number,          // Total bytes usados
 *   all: 2147483648        // Total disponible (2GB en bytes)
 * }
 * 
 * Uso: Se importa en Dashboard para calcular barras de progreso y resumen
 * 
 * Notas:
 * - Usa createSessionClient (sesión del usuario, no admin)
 * - Solo cuenta archivos del propietario actual (Query.equal("owner", [currentUser.$id]))
 * - No cuenta archivos compartidos con el usuario
 * - Almacenamiento total: 2GB (2 * 1024 * 1024 * 1024 bytes)
 */
export async function getTotalSpaceUsed() {
  try {
    // Usa sesión del usuario (no admin)
    const { databases } = await createSessionClient();
    
    // Valida que el usuario esté autenticado
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error("User is not authenticated.");

    // Obtiene todos los archivos del propietario actual
    const files = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.filesCollectionId,
      [Query.equal("owner", [currentUser.$id])],
    );

    // Inicializa el objeto de retorno con estructura por tipo
    const totalSpace = {
      image: { size: 0, latestDate: "" },
      document: { size: 0, latestDate: "" },
      video: { size: 0, latestDate: "" },
      audio: { size: 0, latestDate: "" },
      other: { size: 0, latestDate: "" },
      used: 0,
      all: 2 * 1024 * 1024 * 1024, // 2GB disponible
    };

    // Itera sobre cada archivo y acumula estadísticas
    files.documents.forEach((file) => {
      const fileType = file.type as FileType;
      
      // Suma el tamaño del archivo
      totalSpace[fileType].size += file.size;
      totalSpace.used += file.size;

      // Actualiza la fecha más reciente por tipo
      if (
        !totalSpace[fileType].latestDate ||
        new Date(file.$updatedAt) > new Date(totalSpace[fileType].latestDate)
      ) {
        totalSpace[fileType].latestDate = file.$updatedAt;
      }
    });

    return parseStringify(totalSpace);
  } catch (error) {
    handleError(error, "Error calculating total space used:, ");
  }
}





