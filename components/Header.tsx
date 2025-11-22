/**
 * Header.tsx
 *
 * Barra superior de la aplicación que contiene:
 * - Componente `Search` (campo de búsqueda)
 * - `FileUploader` para subir archivos rápidamente
 * - Form action que dispara `signOutUser` como acción del servidor
 *
 * Props:
 * - userId: ID del usuario (se pasa a FileUploader como ownerId)
 * - accountId: ID de la cuenta Appwrite (pasado a FileUploader)
 *
 * Notas de seguridad:
 * - El botón de logout está implementado como un <form action> que ejecuta
 *   una server action (`signOutUser`). Esto mantiene las credenciales y la lógica
 *   de sesión en el servidor, evitando exponer keys en el cliente.
 *
 * Este archivo solo añade documentación y comentarios; no modifica la
 * funcionalidad existente.
 */

import React from 'react'
import Image from 'next/image'
import { Button } from './ui/button'
import Search from './Search'
import FileUploader from './FileUploader'
import { signOutUser } from '@/lib/actions/user.actions'

/**
 * Header component
 *
 * @param {{ userId: string, accountId: string }} props
 */
const Header = ({ userId, accountId } : {userId: string; accountId: string; } ) => {
  return (
    <header className='header'>
        {/* Search: input de búsqueda global */}
        <Search/>
        <div className='header-wrapper'>
            {/* FileUploader integrado en header para uploads rápidos */}
            <FileUploader ownerId={userId} accountId={accountId} />

            {/* Logout form: ejecuta server action signOutUser via form action */}
            <form action={async () => {
                'use server'
                
                // signOutUser es una server action que limpia sesión en servidor
                await signOutUser();
            } } >
                <Button type='submit' className='sign-out-button'>
                    <Image src='/assets/icons/logout.svg' 
                    alt='logo' 
                    width={24} 
                    height={24}  
                    className='w-6'
                    />
                    {/* Icon-only button: no text por diseño */}
                </Button>
            </form>
        </div>
    </header>
  )
}

export default Header
