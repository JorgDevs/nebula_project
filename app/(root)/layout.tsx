/**
 * Layout: app/(root)/layout.tsx
 *
 * Layout raíz para todas las rutas autenticadas (dentro de la carpeta (root)).
 * Actúa como envoltura que:
 * 1. Valida que el usuario esté autenticado (redirige a /sign-in si no)
 * 2. Construye la estructura de grid: Sidebar + (Header + MobileNav + main-content)
 * 3. Proporciona el contexto global (currentUser) a todos los hijos
 * 4. Incluye el componente Toaster para notificaciones globales
 *
 * Notas de configuración:
 * - `export const dynamic = 'force-dynamic'`: Fuerza regeneración en cada request
 *   (no usar cache estático) para que los datos de usuario siempre sean frescos.
 * - `getCurrentUser()` es una server action que valida la sesión en Appwrite
 * - Si no hay usuario autenticado, redirige automáticamente
 */

import Header from '@/components/Header'
import MobileNavigation from '@/components/MobileNavigation'
import Sidebar from '@/components/Sidebar'
import React from 'react'
import { getCurrentUser } from '@/lib/actions/user.actions'
import { redirect } from 'next/navigation'
import { Toaster } from "@/components/ui/toaster"

// Fuerza regeneración dinámica de este layout en cada solicitud
export const dynamic = 'force-dynamic';

/**
 * Root Layout Component
 *
 * @param {React.ReactNode} children - Componentes internos (pages dentro de (root))
 */
const layout = async ({ children }: { children: React.ReactNode }) => {
   // Obtener usuario actual desde sesión (server action)
   const currentUser = await getCurrentUser();

   // Si no hay usuario autenticado, redirigir a sign-in
   if (!currentUser) return redirect('/sign-in'); 

  return (
     <main className='flex h-screen'>
        {/* Sidebar desktop (el componente se encarga de ocultarse en móvil) */}
        <Sidebar {...currentUser} />

        <section className='flex h-full flex-1 flex-col'>
            {/* Navegación móvil: drawer con menú */}
            <MobileNavigation {...currentUser}  />

            {/* Header: barra superior con Search, FileUploader, Logout */}
            <Header userId={currentUser.$id} accountId={currentUser.accountId} />

            {/* Contenedor principal para pages */}
            <div className='main-content'> {children} </div>
        </section>

         {/* Toaster global para mostrar notificaciones (toast alerts) */}
         <Toaster />
     </main>
  )
}

export default layout

