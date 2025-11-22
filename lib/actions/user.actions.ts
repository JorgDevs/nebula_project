/**
 * USER ACTIONS - Server-side authentication and user management
 * 
 * Ubicación: lib/actions/user.actions.ts
 * Directiva: "use server" - Todas las funciones se ejecutan en el servidor
 * 
 * Este archivo centraliza toda la lógica de autenticación y gestión de usuarios:
 * - Autenticación OTP basada en email (sin contraseña)
 * - Creación de cuentas de usuario
 * - Verificación de OTP
 * - Obtención del usuario actual
 * - Cierre de sesión
 * - Sign in existentes
 * 
 * Flujo de autenticación (OTP):
 * 1. Usuario ingresa email en SignUp/SignIn
 * 2. Se envía OTP al email (createEmailToken en Appwrite)
 * 3. Usuario recibe código en email e ingresa en el app
 * 4. Se verifica el OTP (verifySecret)
 * 5. Se crea sesión y cookie con token
 * 6. Usuario accede al app
 * 
 * Dependencias:
 * - Appwrite Account API: Para manejo de sesiones y OTP
 * - Appwrite Databases: Para almacenar datos de usuario
 * - Next.js cookies: Para persistencia de sesión
 * - Next.js navigation: Para redirecciones
 */

"use server"

//    **Create account flow**
// 1. User enters full name and email
// 2. Check if the user already exist using the email (we will use this to identify if we still need to create a user document or not)
// 3. Send OTP to user's email
// 1. This will send a secret key for creating a session. The secret key OTP will be sent to the user's account email. If the user's auth has
// 4. Create a new user document if the user us a new user
// 5. Return the user's accountId that will be used to complete the login process later with the OTP
// Verify OTP and authenticate to login  


import { createAdminClient, createSessionClient } from "@/lib/appwrite"
import { appwriteConfig } from "../appwrite/config";
import { Query, ID } from "node-appwrite";
import { error } from "console";
import { parseStringify } from "../utils";
import { cookies } from "next/headers";
import { avatarPlaceholderUrl } from "@/constants";
import { redirect } from "next/navigation";

/**
 * getUserByEmail
 * 
 * Busca un usuario existente en la base de datos por su email.
 * 
 * @param email - Dirección de email a buscar
 * 
 * Retorna: Documento del usuario si existe, null si no existe
 * 
 * Nota: Usa Query.equal para búsqueda exacta de email
 * 
 * Uso: Para verificar si un usuario ya está registrado antes de crear cuenta
 */
const getUserByEmail = async (email: string) => {
    const { databases } = await createAdminClient()

    // Consulta la colección de usuarios por email
    const result = await databases.listDocuments(
    appwriteConfig.databaseId,
    appwriteConfig.usersCollectionId,
    [Query.equal("email", [email])],
    );

    // Retorna el primer documento si existe, null si no hay resultados
    return result.total > 0 ? result.documents[0] : null;
};

/**
 * handleError
 * 
 * Función auxiliar para manejo centralizado de errores.
 * 
 * @param error - El objeto error capturado
 * @param message - Mensaje descriptivo del error
 * 
 * Comportamiento: Registra en consola y relanza el error
 * Nota: En producción, usar servicio de logging (Sentry, etc.)
 */
const handleError = (error: unknown, message: string ) => {
    console.log(error, message);
    throw error;
}

/**
 * sendEmailOTP
 * 
 * Envía un código OTP al email del usuario.
 * Este código se utilizará para verificar la identidad y crear una sesión.
 * 
 * @param email - Dirección de email donde enviar el OTP
 * 
 * Flujo:
 * 1. Usa Appwrite Account API (createEmailToken)
 * 2. Genera un token único y lo envía al email
 * 3. El usuario recibe el código en su inbox
 * 4. Retorna el userId que se usa en verifySecret
 * 
 * Retorna: userId del Appwrite Account (para uso en verifySecret)
 * 
 * Nota: El OTP es enviado automáticamente por Appwrite al email del usuario
 * 
 * Errores: Si el email no es válido o falla el envío, lanza error
 */
export const sendEmailOTP = async ({ email }: { email: string }) => {
    const { account } = await createAdminClient();

    try {
        // Crea un token de email (OTP) para el usuario
        // Appwrite automáticamente envía el código al email
        const session = await account.createEmailToken(ID.unique(), email);

        // Retorna el userId que se usará en verifySecret
        return session.userId;
    } catch (error) {
        handleError(error, "Failed to send email OTP");
    }
};



/**
 * createAccount
 * 
 * Crea una nueva cuenta de usuario o reutiliza una existente.
 * 
 * @param fullName - Nombre completo del usuario
 * @param email - Email del usuario
 * 
 * Flujo:
 * 1. Verifica si el usuario ya existe por email
 * 2. Envía OTP al email (valida que el email sea válido)
 * 3. Si es usuario nuevo, crea documento en la base de datos con:
 *    - fullName: Nombre del usuario
 *    - email: Email único
 *    - avatar: Avatar placeholder (de constants)
 *    - accountId: ID de la cuenta Appwrite
 * 4. Retorna el accountId para usar en el siguiente paso (verifySecret)
 * 
 * Retorna: { accountId: string } si es exitoso
 * 
 * Notas:
 * - Si el usuario ya existe, solo se reenvía el OTP (no se actualiza documento)
 * - El avatar es un placeholder por defecto (avatarPlaceholderUrl)
 * - El accountId viene del OTP enviado (userId)
 * 
 * Errores:
 * - Si falla el envío de OTP: "Failed to send an OTP"
 * - Si falla la creación del documento: Se propaga el error
 */
export const createAccount = async ({
    fullName,
    email,
}: {
    fullName: string;
    email: string;
}) => {
    // Verifica si el usuario ya existe
    const existingUser = await getUserByEmail(email);

    // Envía OTP al email
    const accountId = await sendEmailOTP({ email });
    if (!accountId) throw new Error("Failed to send an OTP");

    // Si es usuario nuevo, crea el documento
    if(!existingUser) {
        const { databases } = await createAdminClient();

        // Crea documento con datos del usuario
        await databases.createDocument(
            appwriteConfig.databaseId,
            appwriteConfig.usersCollectionId,
            ID.unique(), {
                fullName,
                email,
                avatar: avatarPlaceholderUrl, // Avatar por defecto
                accountId, // ID de cuenta Appwrite
            },
        );
    }
    
    // Retorna el accountId para el siguiente paso (verifySecret)
    return parseStringify({ accountId })
};

/**
 * verifySecret
 * 
 * Verifica el código OTP del usuario y crea una sesión autenticada.
 * 
 * @param accountId - ID de cuenta Appwrite (obtenido en createAccount o sendEmailOTP)
 * @param password - Código OTP enviado al email del usuario
 * 
 * Flujo:
 * 1. Usa Appwrite Account API (createSession) con accountId y OTP como password
 * 2. Si es válido, crea una sesión
 * 3. Almacena el token de sesión en una cookie httpOnly, segura
 * 4. Cookie persiste para todas las requests al servidor
 * 5. Retorna el sessionId
 * 
 * Cookie configurada con:
 * - httpOnly: true - No accesible desde JavaScript (protección XSS)
 * - secure: true - Solo se envía sobre HTTPS
 * - sameSite: "strict" - Protección CSRF
 * - path: "/" - Disponible en todo el sitio
 * 
 * Retorna: { sessionId: string }
 * 
 * Errores: Si el OTP es inválido o expiró, lanza "Failed to verify OTP"
 * 
 * Nota: Después de esto, el usuario está autenticado y puede acceder a áreas protegidas
 */
export const verifySecret = async ({
  accountId,
  password,
}: {
  accountId: string;
  password: string;
}) => {
  try {
    const { account } = await createAdminClient();

    // Crea la sesión usando el accountId y OTP
    const session = await account.createSession(accountId, password);

    // Almacena el token de sesión en una cookie segura
    (await cookies()).set("appwrite-session", session.secret, {
      path: "/",
      httpOnly: true, // No accesible desde JavaScript
      sameSite: "strict", // Protección contra CSRF
      secure: true, // Solo HTTPS
    });

    // Retorna el ID de la sesión
    return parseStringify({ sessionId: session.$id });
  } catch (error) {
    handleError(error, "Failed to verify OTP");
  }
};

/**
 * getCurrentUser
 * 
 * Obtiene los datos completos del usuario autenticado actualmente.
 * 
 * Flujo:
 * 1. Usa sesión del usuario (createSessionClient - no admin)
 * 2. Obtiene el account ID de la sesión actual
 * 3. Busca el documento del usuario en la base de datos
 * 4. Retorna los datos completos del usuario
 * 
 * Retorna: 
 * - Documento del usuario con campos: { fullName, email, avatar, accountId, ... }
 * - null si no encuentra el usuario o no está autenticado
 * 
 * Uso: Se llama al inicio de funciones para validar autenticación
 * 
 * Ejemplos de uso:
 * - Validar en server actions que el usuario está autenticado
 * - Obtener datos del usuario para mostrar en UI
 * - Validar permisos antes de operaciones
 * 
 * Notas:
 * - Usa sesión del usuario (no admin), por seguridad
 * - Si la sesión no existe o expiró, lanza error que se captura
 * - No reintenta; si falla, retorna null
 */
export const getCurrentUser = async () => {
  try {
    // Usa la sesión del usuario actual
    const { databases, account } = await createSessionClient();

    // Obtiene el account ID de la sesión actual
    const result = await account.get();

    // Busca el documento del usuario en la base de datos
    const user = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.usersCollectionId,
      [Query.equal("accountId", result.$id)],
    );

    // Retorna null si no existe el documento
    if (user.total <= 0) return null;

    // Retorna el documento del usuario
    return parseStringify(user.documents[0]);
  } catch (error) {
    console.log(error);
  }
};

/**
 * signOutUser
 * 
 * Cierra la sesión del usuario autenticado.
 * 
 * Flujo:
 * 1. Obtiene la sesión actual del usuario
 * 2. Elimina la sesión en Appwrite Account
 * 3. Elimina la cookie de sesión
 * 4. Redirige al usuario a la página de sign-in
 * 
 * Notas:
 * - Usa block finally para garantizar redirección incluso si hay errores
 * - Elimina tanto sesión en Appwrite como cookie del navegador
 * - Redirección es permanente (no regresa atrás)
 * 
 * Errores: Si algo falla, se loguea pero igual redirige
 * 
 * Uso: Se llama cuando usuario hace click en "Logout" o "Sign Out"
 */
export const signOutUser = async () => {
  const { account } = await createSessionClient();

  try {
    // Elimina la sesión actual en Appwrite
    await account.deleteSession("current");
    
    // Elimina la cookie de sesión
    (await cookies()).delete("appwrite-session");
  } catch (error) {
    handleError(error, "Failed to sign out user");
  } finally {
    // Redirige al sign-in, con o sin error
    redirect("/sign-in");
  }
};

/**
 * signInUser
 * 
 * Autentica un usuario existente (sign in).
 * 
 * @param email - Email del usuario a autenticar
 * 
 * Flujo:
 * 1. Busca el usuario por email
 * 2. Si existe: Envía OTP al email y retorna su accountId
 * 3. Si NO existe: Retorna null con mensaje de error
 * 
 * Retorna:
 * - { accountId: string } - Si usuario existe (envía OTP)
 * - { accountId: null, error: "User not found" } - Si no existe
 * 
 * Notas:
 * - Similar a createAccount, pero para usuarios existentes
 * - No crea documento nuevo
 * - Solo reenvía el OTP
 * 
 * Diferencia con createAccount:
 * - createAccount: Crea documento si no existe
 * - signInUser: Solo para usuarios existentes
 * 
 * Uso: Cuando usuario ingresa email en página de Sign In
 */
export const signInUser = async ({ email }: { email: string }) => {
  try {
    // Busca si el usuario existe
    const existingUser = await getUserByEmail(email);

    // Si existe, envía OTP y retorna accountId
    if (existingUser) {
      await sendEmailOTP({ email });
      return parseStringify({ accountId: existingUser.accountId });
    }

    // Si no existe, retorna error
    return parseStringify({ accountId: null, error: "User not found" });
  } catch (error) {
    handleError(error, "Failed to sign in user");
  }
};






