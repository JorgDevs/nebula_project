import Image from "next/image";

/**
 * Auth Layout Component
 * 
 * Propósito:
 * Layout compartido para todas las páginas de autenticación (sign-in, sign-up).
 * Proporciona una estructura de dos columnas responsive:
 * - Columna izquierda: Panel decorativo con branding y descripción (solo en desktop)
 * - Columna derecha: Área blanca con formulario de auth y logo móvil
 * 
 * Responsive Design:
 * - Móvil (< lg): Solo muestra columna derecha con logo pequeño
 * - Tablet/Desktop (lg): Muestra ambas columnas
 * - XL (xl): Columna izquierda ocupa menos espacio (2/5 en lugar de 1/2)
 * 
 * Props:
 * @param children - Elementos hijos (formularios de sign-in/sign-up renderizados por Next.js)
 * 
 * Estructura:
 * - Contenedor principal: flex, min-h-screen (ocupa toda la altura del viewport)
 * - Sección izquierda (brand): logo, heading, descripción, imagen decorativa
 * - Sección derecha (form): logo móvil, children (formulario)
 */
const Layout = ( {children} : { children: React.ReactNode } ) => {
  return (
    // Contenedor principal: flexbox, altura mínima = 100% del viewport
    <div className='flex min-h-screen'>
        {/* 
         * SECCIÓN IZQUIERDA - Panel de Branding (Desktop)
         * 
         * Clases CSS:
         * - hidden: oculto en mobile/tablet
         * - lg:flex: visible en pantallas grandes (1024px+)
         * - w-1/2: ocupa 50% del ancho en lg
         * - xl:w-2/5: ocupa 40% del ancho en pantallas extra-grandes (1280px+)
         * - bg-brand: fondo rojo/brand (color primario del app)
         * - items-center justify-center: centra el contenido (flex)
         * - p-7: padding para mantener distancia de bordes
         */}
        <section className= "hidden w-1/2 items-center justify-center bg-brand p-7 lg:flex xl:w-2/5">
            <div className="flex max-h-[800px] max-w-[430px] flex-col justify-center space-y-7">
                {/* Logo del app - versión completa */}
               {/*  <Image 
                src="/assets/icons/logo-full.svg"
                alt="logo"
                width={160}
                height={82}
                className="h-auto"
                /> */}

                {/* Contenido de texto: título y descripción */}
                <div className="space-y-5 text-white">
                    {/* Título principal: "Manage your files the best way" */}
                    <h1 className="h1">Manage your files the best way</h1>
                    
                    {/* Subtítulo: descripción breve del servicio */}
                    <p className="body-1">
                        This is a place where you can store all your documents.
                    </p>
                </div>

                {/* Imagen decorativa: archivos con efecto hover */}
                <div>
                    <Image
                     src="/assets/images/files.png"
                     alt="Files"
                     width={300}
                     height={300}
                     // Efecto: rota levemente y aumenta escala al pasar el mouse
                     className="transition-all hover:rotate-2 hover:scale-105"
                    />
                </div>
            </div>
        </section>
        {/* 
         * SECCIÓN DERECHA - Área del Formulario (Móvil + Desktop)
         * 
         * Clases CSS:
         * - flex flex-1: ocupa el espacio restante disponible
         * - flex-col: distribuye elementos en columna
         * - items-center: centra horizontalmente
         * - bg-white: fondo blanco
         * - p-4 py-10: padding móvil (horizontal 4, vertical 10)
         * - lg:justify-center: centra verticalmente en pantallas grandes
         * - lg:p-10 lg:py-0: padding desktop mayor y sin padding vertical
         */}
        <section className="flex flex-1 flex-col items-center bg-white p-4 py-10 lg:justify-center lg:p-10 lg:py-0">
            {/* 
             * Logo móvil - solo visible en pantallas pequeñas
             * 
             * - mb-16: margen inferior para separar del formulario
             * - lg:hidden: oculto en pantallas grandes (lg y mayores)
             * - w-[200px] lg:w-[250px]: responsive pero oculto en lg+ así que la clase lg no aplica
             */}
            <div className="mb-16 lg:hidden">
                <Image
            src="/assets/icons/logo-full-brand.svg"
            alt="logo"
            width={224}
            height={82}
            className="h-auto w-[200px] lg:w-[250px]"
            />
            </div>
            {/* 
             * Renderiza el formulario de autenticación (sign-in o sign-up)
             * Inyectado por Next.js App Router desde rutas hijas:
             * - app/(auth)/sign-in/page.tsx -> <AuthForm type="sign-in" />
             * - app/(auth)/sign-up/page.tsx -> <AuthForm type="sign-up" />
             */}
            {children}
        </section>
    </div>
  )
}

// Exporta el layout como default para que Next.js lo use en la ruta
export default Layout
