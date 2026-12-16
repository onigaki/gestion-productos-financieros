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
   * URL del logo.
   */
  logo: string;
  /**
   * Fecha de liberación.
   */
  date_release: string;
  /**
   * Fecha de revisión.
   */
  date_revision: string;
}
