'use client'

import React, { use } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {  navItems } from '@/constants'
import { cn } from '@/lib/utils'
import { Interface } from 'readline'

interface Props {
    fullName: string;
    avatar: string;
    email: string;
}
/**
 * Sidebar
 *
 * Componente lateral de navegación usado en las páginas protegidas.
 * - Cliente (use client) porque usa hooks del cliente (`usePathname`).
 * - Muestra el logo, la lista de navegación (`navItems`) y el bloque de usuario.
 *
 * Props:
 * - fullName: nombre completo del usuario (se muestra en desktop)
 * - avatar: URL de la imagen de avatar
 * - email: correo del usuario
 *
 * Consideraciones de diseño:
 * - En pantallas grandes (`lg`) muestra el logo completo y los nombres de las secciones.
 * - En pantallas pequeñas muestra iconos y la versión compacta del logo.
 *
 * Dependencias:
 * - `navItems` (constants) para construir la lista de navegación
 * - `cn` helper para combinar clases Tailwind condicionalmente
 */
const Sidebar = ({ fullName, avatar, email }: Props  ) => {
    const pathname = usePathname();


  return (
    <aside className='sidebar flex h-screen flex-col justify-between'>
      <Link href='/'>
        <Image
          src='/assets/icons/logo-full-brand.svg'
          alt='logo'
          width={160}
          height={50}
          className='hidden h-auto lg:block'
        />

        <Image
          src='/assets/icons/logo-brand.svg'
          alt='logo'
          width={52}
          height={52}
          className='lg:hidden'
        />
      </Link>

       <nav className="sidebar-nav">
    <ul className="flex flex-col gap-4 px-4">
      {navItems.map(({ url, name, icon }) => (
        <Link key={name} href={url} className="lg:w-full">
          {/*
            Cada item es un `Link` que envuelve el `li` para aprovechar
            la navegación cliente de Next.js. Usamos `cn` para combinar la
            clase base y la clase activa cuando `pathname === url`.
          */}
          <li
            className={cn(
              "sidebar-nav-item",
              pathname === url && "shad-active"
            )}
          >
            {/* Icono: se marca visualmente cuando la ruta está activa */}
            <Image
              src={icon}
              alt={name}
              width={20}
              height={20}
              className={cn(
                "nav-icon",
                pathname === url && "nav-icon-active"
              )}
            />
            {/* Nombre de la sección (solo visible en pantallas lg+) */}
            <p className="hidden lg:block">{name}</p>
          </li>
        </Link>
      ))}
    </ul>
  </nav>


<div className='p4'>
    
      {/* <Image
        src='/assets/images/files-2.png'
        alt='logo'
        width={300}
        height={250}
        className=' w-24 sm:w-32 md:w-40 lg:w-60 h-auto mx-auto'
      /> */}
</div>

      <div className='sidebar-user-info'>
        <Image
          src={avatar}
          alt='Avatar'
          width={44}
          height={44}
          className='sidebar-user-avatar'
        />
        <div className='hidden lg:block'>
            {/* En desktop mostramos nombre y email; en mobile está oculto para ahorrar espacio */}
            <p className='subtitle-2 capitalize'> {fullName} </p>
            <p className='caption'> {email} </p>
        </div>
      </div>



    </aside>
  )
}

export default Sidebar
