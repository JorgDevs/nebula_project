<div align="center">
  <br />
    <a target="_blank">
      <img src="public/readme/banner_neb.jpeg" alt="Project Banner">
    </a>
  <br />

  <div>
     <img src="https://img.shields.io/badge/-Next_JS-black?style=for-the-badge&logoColor=white&logo=nextdotjs&color=000000" alt="nextdotjs" />
    <img src="https://img.shields.io/badge/-TypeScript-black?style=for-the-badge&logoColor=white&logo=typescript&color=3178C6" alt="typescript" />
    <img src="https://img.shields.io/badge/-Tailwind_CSS-black?style=for-the-badge&logoColor=white&logo=tailwindcss&color=06B6D4" alt="tailwindcss" />
    <img src="https://img.shields.io/badge/-Appwrite-black?style=for-the-badge&logoColor=white&logo=appwrite&color=FD366E" alt="appwrite" />
  </div>

<h3 align="center">Plataforma de almacenamiento y compartición de archivos
</h3>

   <div align="center">
     <b>Un gestor de archivos moderno basado en la nube, desarrollado con Next.js 15, React 19 y Appwrite.
     </b>
  </div>
</div>

## 📋 <a name="table">Table of Contents</a>

1. 🤖 [Introduccion](#introduction)
2. ⚙️ [Tech Stack](#tech-stack)
3. 🔋 [Caracteristicas](#features)
4. 🤸 [Quick Start](#quick-start)


## <a name="introduction">🤖 Introduccion</a>

Nebula es una plataforma moderna de gestión de almacenamiento y compartición de archivos que permite a los usuarios subir, gestionar, descargar y compartir archivos fácilmente.
Desarrollada con **Next.js 15**, **React 19**, **TailwindCSS** y el **SDK de Appwrite**, la plataforma se centra en el rendimiento, una interfaz de usuario limpia y una arquitectura escalable.


## <a name="tech-stack">⚙️ Tech Stack</a>

- React 19
- Next.js 15
- Appwrite
- TailwindCSS
- ShadCN
- TypeScript

## <a name="features">🔋 Caracteristicas</a>
👉 **Autenticación de usuario con Appwrite**: Implementa las funciones de registro, inicio de sesión y cierre de sesión mediante el sistema de autenticación de Appwrite.

👉 **Carga de archivos**: Carga fácilmente diversos tipos de archivos, como documentos, imágenes, vídeos y audio, garantizando la seguridad de todos tus datos importantes.

👉 **Visualización y gestión de archivos**: Los usuarios pueden explorar los archivos cargados y almacenados en Appwrite, verlos en una nueva pestaña, renombrarlos o eliminarlos.

👉 **Descarga de archivos**: Los usuarios pueden descargar los archivos cargados y acceder instantáneamente a documentos esenciales.

👉 **Compartir archivos**: Comparte fácilmente los archivos cargados con otros usuarios, facilitando la colaboración y el acceso a contenido importante.

👉 **Panel de control**: Obtén información valiosa de un vistazo con un panel de control dinámico que muestra el almacenamiento total y consumido, las cargas recientes y un resumen de los archivos agrupados por tipo.

👉 **Búsqueda global**: Los usuarios pueden encontrar rápidamente archivos y contenido compartido en toda la plataforma gracias a una potente función de búsqueda global.

👉 **Opciones de ordenación**: Organiza tus archivos de forma eficiente ordenándolos por fecha, nombre o tamaño, lo que facilita enormemente su gestión.

👉 **Diseño moderno y adaptable**: Una interfaz de usuario moderna y minimalista que prioriza la usabilidad, garantizando una estética impecable en todos los dispositivos.

Y muchas más funciones, incluyendo las últimas características de **React 19**, **Next.js 15** y **Appwrite**, además de una arquitectura de código optimizada y la posibilidad de reutilización.

## <a name="quick-start">🤸 Quick Start</a>

Follow these steps to set up the project locally on your machine.

**Prerequisites**

Make sure you have the following installed on your machine:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/en)
- [npm](https://www.npmjs.com/) (Node Package Manager)

**Cloning the Repository**

```bash
git clone https://github.com/JorgDevs/nebula_project.git
cd nebula_project
```

**Installation**

Install the project dependencies using npm:

```bash
npm install
```

**Set Up Environment Variables**

Create a new file named `.env.local` in the root of your project and add the following content:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1"
NEXT_PUBLIC_APPWRITE_PROJECT=""
NEXT_PUBLIC_APPWRITE_DATABASE=""
NEXT_PUBLIC_APPWRITE_USERS_COLLECTION=""
NEXT_PUBLIC_APPWRITE_FILES_COLLECTION=""
NEXT_PUBLIC_APPWRITE_BUCKET=""
NEXT_APPWRITE_KEY=""
```

Replace the values with your actual Appwrite credentials. You can obtain these credentials by signing up &
creating a new project on the [Appwrite website](https://appwrite.io/).

**Running the Project**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the project.


