/**
 * Rutas de la API, relativas a su dirección base.
 */
export const ENDPOINTS = {
  /**
   * Listado y alta de productos; edición y eliminación con el identificador al final.
   */
  productos: '/products',
  /**
   * Comprobación de si un identificador ya existe, con el identificador al final.
   */
  verificacionProducto: '/products/verification',
} as const;
