/**
 * Datos que la aplicación envía para crear o actualizar un producto.
 */
export interface ProductoRequest {
  /**
   * Identificador único.
   */
  id: string;
  /**
   * Nombre del producto.
   */
  nombre: string;
  /**
   * Descripción del producto.
   */
  descripcion: string;
  /**
   * URL del logo.
   */
  logo: string;
  /**
   * Fecha de liberación, con formato `YYYY-MM-DD`.
   */
  fechaLiberacion: string;
  /**
   * Fecha de revisión, con formato `YYYY-MM-DD`.
   */
  fechaRevision: string;
}
