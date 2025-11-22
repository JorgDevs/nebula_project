/**
 * MobileNavigation.tsx
 *
 * Navegación móvil para la app: muestra el logo, un botón menú (Sheet) y dentro del
 * sheet muestra el perfil del usuario, la lista de navegación (navItems), el
 * componente `FileUploader` y el botón de logout.
 *
 * Características y patrones:
 * - Implementado como componente cliente (`'use client'`) porque maneja UI y estado local
 * - Usa `Sheet` (drawer) para mostrar el menú completo en pantalla pequeña
 * - Mapea `navItems` desde `constants` para construir links dinámicos
 * - Integra `FileUploader` para cargar archivos desde móvil
 * - `signOutUser` se dispara desde el botón de logout (server action)
 *
 * Props: ver la interfaz `Props` definida más abajo. No altera comportamiento cuando
 * se agregan comentarios; mantener la API actual para compatibilidad.
 */
'use client'
import { use, useState } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Separator } from '@radix-ui/react-separator'
import Link from 'next/link'
import { navItems } from '@/constants'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'
import FileUploader from './FileUploader'
import { signOutUser } from '@/lib/actions/user.actions'

/**
 * Props del componente MobileNavigation
 *
 * Nota: las propiedades vienen desde el layout/session. Los nombres actuales
 * coinciden con el uso en la app (p. ej. `accounstId` está escrito así en la
 * firma original). No renombrar sin actualizar los sitios consumidores.
 *
 * @property {$id} - ID del propietario (se reasigna a ownerId al desestructurar)
 * @property {string} accounstId - ID de la cuenta Appwrite (nota: hay una s faltante en el nombre)
 * @property {string} fullName - Nombre completo del usuario para mostrar
 * @property {string} avatar - URL del avatar del usuario
 * @property {string} email - Email del usuario
 */
interface Props {
  $id: string;
  accounstId: string;
  fullName: string;
  avatar: string;
  email: string;
}

const MobileNavigation = ({ 
  $id: ownerId,
  accounstId,
  fullName,
  avatar,
  email
 }: Props
) => {
  // ownerId: reasignado desde prop $id (esta es la convención usada en el layout)
  // accounstId: id de la cuenta Appwrite (nota: nombre con typo conservado)

  // Estado local: controla si el Sheet (drawer) está abierto en móvil
  const [Open, setOpen] = useState(false);

  // Pathname actual para marcar la ruta activa en el menú
  const pathname = usePathname();
  



  return (
    <header className='mobile-header'>
      <Image
        src="/assets/icons/logo-full-brand.svg"
        alt="logo"
        width={120}
        height={52}
        className='h-auto'
      />
      
      {/* Sheet: menú deslizable (drawer) para navegación móvil
          - `open` controlado por estado local `Open`
          - `onOpenChange` sincroniza el estado cuando el drawer se abre/cierra
      */}
      <Sheet open={Open} onOpenChange={setOpen}>
  {/* Trigger visual (icono de menú) que abre el Sheet */}
  <SheetTrigger>
    <Image
      src="/assets/icons/menu.svg"
      alt="Search"
      width={30}
      height={30}
      className='h-auto'
    />
  </SheetTrigger>
  {/* Contenido del Sheet: header usuario, navigation, uploader y botón de logout */}
  <SheetContent className='shad-sheet h-screen px-3'>
      <SheetTitle>
        <div className='header-user'>
          <Image
            src= {avatar}
            alt="avatar"
            width={44}
            height={44}
            className='header-user-avatar'
          />
          
    <div className='sm:hidden lg:block'>
        <p className='subtitle-2 capitalize'>{fullName}</p>
        <p className='caption'>{email}</p>
      </div>
        </div>
        <Separator className='mb-4 bg-light-200/20' />
      </SheetTitle>
      <nav className='mobile-nav'>
        <ul className='mobile-nav-list'>
          {/* Mapeo dinámico de `navItems` (desde `constants`) para generar las rutas del menú */}
          {navItems.map(({ url, name, icon }) => (
        <Link key={name} href={url} className="lg:w-full">
          <li
            className={cn(
              "mobile-nav-item",
              // Si la ruta actual coincide con url, aplicar clase activa
              pathname === url && "shad-active"
            )}
          >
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
            {/* Nombre de la ruta mostrado en el item */}
            <p >{name}</p>
          </li>
        </Link>
      ))}
        </ul>
      </nav>

      <Separator className='my-5 bg-light-200/20' />

      <div className='flex flex-col justify-between gap-5'>
        {/* FileUploader integrado en el menú móvil para permitir uploads desde el drawer */}
        <FileUploader  ownerId={ownerId} accountId={accounstId} />
        {/* Botón de logout: llama action server `signOutUser` */}
        <Button 
      type='submit' 
      className='mobile-sign-out-button' 
      onClick={async () => await signOutUser() }
      >
        <Image 
          src='/assets/icons/logout.svg' 
          alt='logo' 
          width={24} 
          height={24}  
                    />
                    <p>Logout</p>
                    
      </Button>
        </div>
      


  </SheetContent>
</Sheet>
      </header>
      
  )
}

export default MobileNavigation
