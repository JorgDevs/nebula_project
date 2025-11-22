/**
 * Sign-in Page: app/(auth)/sign-in/page.tsx
 *
 * Página simple que renderiza el componente `AuthForm` en modo "sign-in".
 * Está ubicada dentro del grupo `(auth)` que agrupa rutas públicas de autenticación.
 *
 * Comportamiento:
 * - Este archivo es un React component (client rendering happens inside AuthForm)
 * - `AuthForm` gestiona el flujo de inicio de sesión (envío, validación, OTP)
 * - Mantener esta página minimalista permite reutilizar `AuthForm` para sign-up
 *
 * Notas:
 * - Para registrar la ruta de sign-up se reutiliza el mismo `AuthForm` con `type="sign-up"`.
 * - No se exporta `metadata` ni server actions aquí; la lógica reside dentro de `AuthForm`.
 */

import AuthForm from '@/components/AuthForm'


const SignIn = () => <AuthForm type="sign-in" />

export default SignIn
