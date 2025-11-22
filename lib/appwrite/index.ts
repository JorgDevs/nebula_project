'use server'

import { Account, Client, Databases, Storage, Avatars } from "node-appwrite";
import { appwriteConfig } from "@/lib/appwrite/config";
import { cookies } from "next/headers";

/**
 * lib/appwrite/index.ts
 *
 * Helpers para crear clientes Appwrite en dos modos:
 * - `createSessionClient()` -> cliente con sesión del usuario actual (scoped)
 * - `createAdminClient()`   -> cliente privilegios de administrador (usa API key)
 *
 * Ambos retornan getters perezosos (`account`, `databases`, `storage`, `avatars`)
 * que construyen las instancias de la SDK sobre el mismo `Client`.
 *
 * Notas de seguridad:
 * - `createSessionClient` depende de una cookie `appwrite-session` HttpOnly, segura
 *   y solo debe usarse para operaciones en nombre del usuario.
 * - `createAdminClient` incluye la secret key del servidor y únicamente debe
 *   ejecutarse en código de servidor (Server Actions / API routes). Nunca exponer
 *   la secret key en el cliente.
 */

export const createSessionClient = async () => {
    const client = new Client()
    .setEndpoint(appwriteConfig.endpointUrl)
    .setProject(appwriteConfig.projectId);

    const session = (await cookies()).get('appwrite-session');

    if(!session || !session.value) throw new Error('No session');

    client.setSession(session.value);

    return {
        get account() {
            return new Account(client);
        },
        get databases() {
            return new Databases(client);
        }
    }

}

export const createAdminClient = async () => {
      const client = new Client()
    .setEndpoint(appwriteConfig.endpointUrl)
    .setProject(appwriteConfig.projectId)
    .setKey(appwriteConfig.secretKey);

   
    return {
        get account() {
            return new Account(client);
        },
        get databases() {
            return new Databases(client);
        },
        get storage() {
            return new Storage(client);
        },
        get avatars() {
            return new Avatars(client);
        }
    }

}

