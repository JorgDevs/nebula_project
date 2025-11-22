"use client"

/**
 * useToast hook
 * -----------------
 * Simple global toast system inspired by `react-hot-toast`.
 * Proporciona una API imperativa `toast()` y un hook `useToast()` para suscribirse
 * al estado de toasts y disparar acciones (dismiss).
 *
 * Contrato / API:
 * - toast(props): crear un toast, devuelve { id, dismiss, update }
 * - useToast(): hook que devuelve { toasts, toast, dismiss }
 *
 * Implementación (resumen):
 * - Reducer central que maneja ADD/UPDATE/DISMISS/REMOVE
 * - `memoryState` actúa como store global in-memory
 * - `listeners` es un array de setters (React setState) para notificar cambios
 * - Los toasts se eliminan en dos pasos: primero se cierran (open=false) y luego
 *   son removidos después de un timeout (TOAST_REMOVE_DELAY) para permitir animaciones
 */

// Inspired by react-hot-toast library
import * as React from "react"

import type {
  ToastActionElement,
  ToastProps,
} from "@/components/ui/toast"

// Límite máximo de toasts renderizados en pantalla (mantener simple)
const TOAST_LIMIT = 1
// Delay para remover el toast del DOM después de cerrarlo (ms)
// Valor largo para permitir transiciones/animaciones del componente Toast
const TOAST_REMOVE_DELAY = 1000000

// Tipo interno del toast que guarda props pasadas junto con id y callback
type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
}

// Acciones soportadas por el reducer
const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

// Generador de ids simples (incremental)
let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type ActionType = typeof actionTypes

// Tipos de acciones para el reducer
type Action =
  | {
      type: ActionType["ADD_TOAST"]
      toast: ToasterToast
    }
  | {
      type: ActionType["UPDATE_TOAST"]
      toast: Partial<ToasterToast>
    }
  | {
      type: ActionType["DISMISS_TOAST"]
      toastId?: ToasterToast["id"]
    }
  | {
      type: ActionType["REMOVE_TOAST"]
      toastId?: ToasterToast["id"]
    }

interface State {
  toasts: ToasterToast[]
}

// Map de timeouts para remover toasts después de cerrarlos
const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string) => {
  // Si ya hay un timeout programado, no lo duplicamos
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    // Una vez pasado el delay, despachar la acción para remover del state
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

// Reducer principal que actualiza el estado de toasts
export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_TOAST":
      // Añadir nuevo toast al inicio y respetar TOAST_LIMIT
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }

    case "UPDATE_TOAST":
      // Actualizar propiedades de un toast existente por id
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      }

    case "DISMISS_TOAST": {
      const { toastId } = action

      // Side effects: programar la eliminación física después de un delay
      // Si toastId es undefined, programar la eliminación para todos
      if (toastId) {
        addToRemoveQueue(toastId)
      } else {
        state.toasts.forEach((toast) => {
          addToRemoveQueue(toast.id)
        })
      }

      // Marcar open: false para disparar animación de cierre en UI
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined
            ? {
                ...t,
                open: false,
              }
            : t
        ),
      }
    }
    case "REMOVE_TOAST":
      // Remover toasts del array: si toastId no definido limpiar todo
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

// Lista de listeners (setState de React) que serán notificados cuando memoryState cambie
const listeners: Array<(state: State) => void> = []

// Estado global en memoria (single source of truth)
let memoryState: State = { toasts: [] }

function dispatch(action: Action) {
  // Reducir el nuevo estado y notificar a los listeners
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => {
    listener(memoryState)
  })
}

// Tipo público para crear un toast (sin id)
type Toast = Omit<ToasterToast, "id">

// API imperativa para crear un toast
function toast({ ...props }: Toast) {
  const id = genId()

  // update permite al consumidor actualizar el toast creado
  const update = (props: ToasterToast) =>
    dispatch({
      type: "UPDATE_TOAST",
      toast: { ...props, id },
    })
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

  // Disparar acción ADD_TOAST con callbacks en onOpenChange para que la UI
  // pueda notificar el cierre del toast (open -> false)
  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss()
      },
    },
  })

  return {
    id: id,
    dismiss,
    update,
  }
}

// Hook react que expone el estado actual y funciones auxiliares
function useToast() {
  const [state, setState] = React.useState<State>(memoryState)

  React.useEffect(() => {
    // Suscribir setState a la lista de listeners para recibir actualizaciones
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [state])

  return {
    ...state,
    // Exponer la API imperativa y un método para dismiss por id
    toast,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  }
}

export { useToast, toast }
