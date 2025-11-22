/**
 * Sign-up Page: app/(auth)/sign-up/page.tsx
 *
 * Página mínima que renderiza `AuthForm` en modo "sign-up".
 * Forma parte del grupo `(auth)` que contiene páginas públicas de autenticación.
 *
 * Notas:
 * - `AuthForm` encapsula toda la lógica de registro (validación, creación de cuenta, envío OTP)
 * - Mantener esta página ligera facilita reutilizar `AuthForm` en distintos contextos
 * - No hay server actions ni metadata en este archivo; la lógica está en el componente reutilizable
 */

import AuthForm from '@/components/AuthForm'

const SignUp = () => <AuthForm type="sign-up" />

export default SignUp
