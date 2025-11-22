/**
 * FormattedDateTime: components/FormattedDateTime.tsx
 *
 * Componente pequeño reutilizable para renderizar fechas formateadas.
 * Envuelve la función utilitaria `formatDateTime` y aplica las clases CSS
 * por defecto para mantener consistencia visual en la app.
 *
 * Contrato / API:
 * - Props:
 *   - date: string (ISO date o fecha compatible con Date.parse)
 *   - className?: string (clases Tailwind adicionales para personalizar el estilo)
 * - Output: Un elemento <p> con la fecha formateada (texto) y clases combinadas
 *
 * Consideraciones y casos borde:
 * - `formatDateTime` centraliza la lógica de formato (zona horaria, localización).
 * - Si `date` no es válido, `formatDateTime` debe devolver una cadena segura
 *   (revisar la implementación en `lib/utils.ts` si se requiere otro comportamiento).
 * - Este componente es presentacional y sin estado; es seguro usarlo en server y client components.
 */

import React from "react";
import { cn, formatDateTime } from "@/lib/utils";

export const FormattedDateTime = ({
  date,
  className,
}: {
  date: string;
  className?: string;
}) => {
  // `cn` mergea las clases por defecto con las opcionales recibidas por props
  // Esto permite reutilizar el componente manteniendo el estilo base (`body-1 text-light-200`)
  // y agregar clases extra desde el lugar donde se use.
  return (
    <p className={cn("body-1 text-light-200", className)}>
      {/* formatDateTime normaliza y formatea la fecha para mostrarla al usuario */}
      {formatDateTime(date)}
    </p>
  );
};
export default FormattedDateTime;