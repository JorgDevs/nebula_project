'use client'
import React, { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Image from "next/image";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Button } from './ui/button';
import { verifySecret, sendEmailOTP } from '@/lib/actions/user.actions';
import { useRouter } from 'next/navigation';

/**
 * OTPModal
 *
 * Modal que muestra la UI para ingresar el OTP enviado por email.
 * - Cliente (`use client`) porque usa estado y hooks de navegación.
 * - Props:
 *    - accountId: string - ID de cuenta Appwrite para crear la sesión
 *    - email: string - email donde se envió el código (mostrado al usuario)
 *    - onClose: () => void - callback que notifica al padre cuando el modal se cierra
 *
 * Flujo principal:
 * 1. El usuario ingresa el código (6 dígitos) en los inputs OTP
 * 2. `handleSubmit` llama a `verifySecret({ accountId, password })` (server action)
 * 3. Si `verifySecret` retorna un sessionId válido, navegamos a `/` (home)
 * 4. El servidor es responsable de crear la cookie de sesión httpOnly
 *
 * Reenvío (handleResendOtp): llama a `sendEmailOTP({ email })` para volver a
 * enviar el código.
 */

const OTPModal = ({
  accountId,
  email,
  onClose
}: {
  accountId: string;
  email: string
  onClose: () => void
}) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");


  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      //Call API to verify OTP
      // `verifySecret` es una server action que intenta crear una sesión usando
      // el accountId y el OTP (password). Si la verificación es exitosa, el
      // servidor almacenará la cookie de sesión httpOnly y retornará un id.
      const sessionId = await verifySecret({ accountId, password });

      // sessionId puede ser undefined/null en caso de fallo; en caso de éxito
      // navegamos al dashboard/home.
      if (sessionId) {
        router.push("/");
      } else {
        setErrorMessage("Invalid code. Please try again.");
      }
    } catch (error) {
      setErrorMessage("Verification failed. Please check your code.");
    } finally {
      setIsLoading(false);
    }
  }

  const handleResendOtp = async () => {
    //Call API to resend OTP
    // Reenvía el OTP al email proporcionado. No mostramos feedback aquí pero
    // podríamos añadir una notificación Toast para confirmar al usuario.
    await sendEmailOTP({ email });
  }

  const handleClose = () => {
    setIsOpen(false);
    // Notifica al padre (AuthForm) que el modal se cerró para limpiar `accountId`
    onClose(); // ← notifica al padre que se cerró
  };


  return (
    <div>
      <AlertDialog open={isOpen} onOpenChange={setIsOpen} >
        <AlertDialogContent className='shad-alert-dialog'>
          <AlertDialogHeader className='relative flex justify-center'>
            <AlertDialogTitle className='h2 text-center'>
              Enter Your OTP
              <Image
                src="/assets/icons/close-dark.svg"
                alt='close'
                width={20}
                height={20}
                onClick={handleClose}
                className='otp-close-button'
              />
            </AlertDialogTitle>
            <AlertDialogDescription className='subtitle-2 text-center text-light-100'>
              We've sent a code to <span className='pl-1 text-brand'> {email} </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <InputOTP maxLength={6} value={password} onChange={setPassword}>
            <InputOTPGroup className='shad-otp'>
              <InputOTPSlot index={0} className='shad-otp-slot' />
              <InputOTPSlot index={1} className='shad-otp-slot' />
              <InputOTPSlot index={2} className='shad-otp-slot' />
              <InputOTPSlot index={3} className='shad-otp-slot' />
              <InputOTPSlot index={4} className='shad-otp-slot' />
              <InputOTPSlot index={5} className='shad-otp-slot' />
            </InputOTPGroup>
          </InputOTP>

          <AlertDialogFooter>
            <div className='flex w-full flex-col gap-4'>
              <AlertDialogAction
                onClick={handleSubmit}
                className='shad-submit-btn h-12'
                type='button'
                disabled={password.length < 6 || isLoading} >
                Submit
                {isLoading && (
                  <Image
                    src="/assets/icons/loader.svg"
                    alt='loader'
                    width={24}
                    height={24}
                    className='ml-2 animate-spin' />
                )}
              </AlertDialogAction>

              {errorMessage && (
                  <p className="subtitle-2 mt-2 text-center text-light-100">{errorMessage}</p>
                )}

              <div className='subtitle-2 mt-2 text-center text-light-100'>
                Didn't get a code?
                <Button type='button'
                  variant="link"
                  className='pl-1 text-brand'
                  onClick={handleResendOtp}
                >
                  Click to resend
                </Button>
              </div>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default OTPModal
