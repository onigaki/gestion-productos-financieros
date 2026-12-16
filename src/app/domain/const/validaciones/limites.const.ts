/**
 * Longitud mínima y máxima de los campos de texto de un producto.
 */
export const LIMITES = {
  id: { minimo: 3, maximo: 10 },
  nombre: { minimo: 5, maximo: 100 },
  descripcion: { minimo: 10, maximo: 200 },
} as const;
