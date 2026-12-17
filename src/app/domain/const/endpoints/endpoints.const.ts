/**
 * Rutas de la API, relativas a su dirección base.
 */
export const ENDPOINTS = {
  /**
   * Listado, alta, edición y eliminación de productos.
   */
  productos: '/products',
  /**
   * Comprobación de si un identificador ya existe.
   */
  verificacionProducto: '/products/verification',
} as const;
