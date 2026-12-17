/**
 * Producto tal como lo responde la API.
 *
 * @remarks
 * Los nombres de sus propiedades los define el contrato de la API.
 */
export interface ProductoEntity {
  /**
   * Identificador único.
   */
  id: string;
  /**
   * Nombre del producto.
   */
  name: string;
  /**
   * Descripción del producto.
   */
  description: string;
  /**
   * Ruta de un icono incluido o dirección `https` de una imagen.
   */
  logo: string;
  /**
   * Fecha de liberación en ISO 8601; la aplicación la envía como `YYYY-MM-DD`.
   */
  date_release: string;
  /**
   * Fecha de revisión en ISO 8601; la aplicación la envía como `YYYY-MM-DD`.
   */
  date_revision: string;
}
