'use client'

/**
 * Sort Component
 * 
 * Propósito:
 * Renderiza un selector (dropdown) que permite cambiar el criterio de ordenamiento
 * de la lista de archivos. Al seleccionar una opción, redirige a la misma página
 * agregando el parámetro de query "sort".
 * 
 * Comportamiento:
 * - Importa los criterios de orden desde @/constants (sortTypes).
 * - Usa hooks de Next.js (usePathname, useRouter) para obtener la ruta actual y navegar.
 * - Al cambiar el valor, ejecuta handleSort que pushea una nueva URL con ?sort=<value>.
 * - Nota: actualmente reemplaza todo el querystring; otros parámetros se perderán.
 * 
 * Dependencias:
 * - ShadCN UI: Select, SelectTrigger, SelectValue, SelectContent, SelectItem
 * - Next.js: usePathname, useRouter (navigation client-side)
 * - Constants: sortTypes (lista de opciones con { label, value })
 * 
 * Estilos CSS:
 * - .sort-select: estilos del trigger (botón)
 * - .sort-select-content: estilos del contenedor de opciones
 * - .shad-select-item: estilos de cada opción
 */

import React from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { usePathname, useRouter } from "next/navigation";
import { sortTypes } from "@/constants";

const Sort = () => {
  // Obtiene la ruta actual (pathname sin query params)
  const path = usePathname();
  
  // Hook para navegación del lado del cliente
  const router = useRouter();

  /**
   * Manejador de cambio de opción de ordenamiento.
   * 
   * @param value - El valor seleccionado del dropdown (ej: "name-asc", "$createdAt-desc")
   * 
   * Acción: Redirige a la misma página con el parámetro ?sort=<value>
   * 
   * ⚠️ Consideración importante:
   * Si hay otros query params existentes (ej: ?search=algo&limit=10),
   * se perderán al hacer push. Para preservarlos, considerar usar URLSearchParams:
   * 
   * const params = new URLSearchParams(window.location.search);
   * params.set('sort', value);
   * router.push(`${path}?${params.toString()}`);
   */
  const handleSort = (value: string) => {
    router.push(`${path}?sort=${value}`);
  };

  return (
    /**
     * Select: componente de ShadCN UI
     * - onValueChange: se dispara al cambiar la opción
     * - defaultValue: primer criterio de ordenamiento (sortTypes[0].value)
     */
    <Select onValueChange={handleSort} defaultValue={sortTypes[0].value}>
      {/* Botón que muestra la opción seleccionada */}
      <SelectTrigger className="sort-select">
        <SelectValue placeholder={sortTypes[0].value} />
      </SelectTrigger>
      
      {/* Contenedor con las opciones de ordenamiento */}
      <SelectContent className="sort-select-content">
        {/* Itera sobre sortTypes e renderiza cada opción */}
        {sortTypes.map((sort) => (
          <SelectItem
            key={sort.label}
            className="shad-select-item"
            value={sort.value}
          >
            {sort.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

// Exporta el componente como default
export default Sort
