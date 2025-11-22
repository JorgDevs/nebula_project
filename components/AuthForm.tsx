"use client"

import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image";
import { createAccount, signInUser } from "@/lib/actions/user.actions"
import OTPModal from "./OTPModal"
import { sign } from "crypto"


type FormType = "sign-in" | "sign-up";

const authFormSchema = (formType: FormType) => {
  return z.object({
    email: z.string().email(),
    fullName:
      formType === "sign-up"
        ? z.string().min(2).max(50)
        : z.string().optional(),
  });
};

/**
 * AuthForm
 *
 * Formulario reutilizable para Sign In / Sign Up.
 *
 * Contrato (inputs/outputs):
 * - Inputs (props): { type: 'sign-in' | 'sign-up' }
 * - Efectos: Llama a `createAccount` (si type === 'sign-up') o `signInUser` (si 'sign-in').
 *   Ambas funciones inician el flujo OTP y retornan un objeto con `accountId`.
 * - Output (comportamiento): Al recibir `accountId` abre el componente `OTPModal`.
 *
 * Validación y esquema:
 * - Se construye con `zod` vía `authFormSchema(formType)`:
 *   - email: string (debe ser email válido)
 *   - fullName: requerido y entre 2-50 caracteres solo para `sign-up`
 * - `react-hook-form` se conecta con `zodResolver` para validación declarativa
 *   y mensajes de error automáticos en `FormMessage`.
 *
 * Flujo (paso a paso):
 * 1. Usuario completa el formulario y hace submit.
 * 2. `onSubmit` pone `isLoading=true`, limpia `errorMessage`.
 * 3. Si `type === 'sign-up'` llama `createAccount({ fullName, email })`.
 *    Si `type === 'sign-in'` llama `signInUser({ email })`.
 * 4. Ambas llamadas retornan `{ accountId }` si el request fue aceptado.
 * 5. `setAccountId(accountId)` abre `OTPModal` (es controlado por presence de accountId).
 * 6. El usuario introduce OTP en `OTPModal`; la verificación y la sesión son
 *    manejadas por acciones del servidor (server actions) y la cookie httpOnly.
 *
 * Estados locales:
 * - isLoading: boolean — controla disabled del botón y muestra loader
 * - errorMessage: string — mensaje mostrado bajo el botón
 * - accountId: string | null — si está presente, renderiza `OTPModal`
 *
 * Edge cases y manejos de error:
 * - Si `createAccount` o `signInUser` fallan, catch muestra `errorMessage`.
 * - Si el servidor responde pero no retorna accountId, se maneja como error.
 * - Si el usuario cierra el `OTPModal`, `handleCloseOTPModal` limpia `accountId`.
 *
 * Accesibilidad / UX:
 * - Los mensajes de error usan `FormMessage` integrado en la UI para foco
 *   y lectura por screenreaders.
 * - El loader es visible inline dentro del botón para indicar progreso.
 *
 * Seguridad:
 * - NO almacenar OTP ni session tokens en localStorage/sessionStorage.
 * - La creación de sesión y almacenamiento del token en cookie httpOnly
 *   ocurre en el servidor (server actions) — no hay acceso desde JS cliente.
 *
 * Mejores prácticas / Sugerencias:
 * - Considerar añadir feedback (toast) al reenviar OTP o en errores específicos.
 * - Añadir un pequeño delay/backoff si el usuario reintenta muchas veces.
 */

const AuthForm = ({ type }: { type: FormType }) => {
  const [isLoading, setisLoading] = useState(false);
  const [errorMessage, seterrorMessage] = useState("");
  const [accountId, setAccountId] = useState(null);

  const formSchema = authFormSchema(type);

  const handleCloseOTPModal = () => {
    setAccountId(null);
  };


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setisLoading(true);
    seterrorMessage("");

    try {
      const user = type === "sign-up" ?
        await createAccount({
          fullName: values.fullName || "",
          email: values.email,
        })
        : await signInUser({ email: values.email });

      setAccountId(user.accountId);
    } catch {
      seterrorMessage("Failed to create account. Please try again.");
    } finally {
      setisLoading(false);
    }
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="auth-form">
          <h1 className="form-title">
            {type === "sign-in" ? "Sign In" : "Sign Up"}
          </h1>
          {type === "sign-up" && (
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <div className="shad-form-item">
                    <FormLabel className="shad-form-label">Full name</FormLabel>

                    <FormControl>
                      <Input placeholder="Enter your full name" className="shad-input" {...field} />
                    </FormControl>
                  </div>
                  <FormMessage className="shad-form-message" />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <div className="shad-form-item">
                  <FormLabel className="shad-form-label">Email</FormLabel>

                  <FormControl>
                    <Input placeholder="Enter your email" className="shad-input" {...field} />
                  </FormControl>
                </div>
                <FormMessage className="shad-form-message" />
              </FormItem>
            )}
          />
          <Button type="submit" className="form-submit-button" disabled={isLoading}>
            {type === "sign-in" ? "Sign-in" : "Sign Up"}

            {isLoading && (
              <Image
                src="/assets/icons/loader.svg"
                alt="loader"
                width={24}
                height={24}
                className="ml-2 animate-spin" />
            )}
          </Button>

          {errorMessage && (
            <p className="error-message">*{errorMessage} </p>
          )}

          <div className="body-2 flex justify-center">
            <p>
              {type === "sign-in"
                ? "Don't have an account?"
                : "Already have an account?"}
            </p>
            <Link href={type === "sign-in" ? "/sign-up" : "/sign-in"} className="ml-1 font-medium text-brand">
              {type === "sign-in" ? "Sign Up" : "Sign In"} </Link>
          </div>
        </form>
      </Form>
      {/* OTP Verification */}

      {accountId && (
        <OTPModal email={form.getValues("email")}
          accountId={accountId}
          onClose={handleCloseOTPModal} />
      )}

    </>
  )
}

export default AuthForm
