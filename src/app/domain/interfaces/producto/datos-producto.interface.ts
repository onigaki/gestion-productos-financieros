/**
 * Datos con los que se crea un producto de la aplicación.
 */
export interface DatosProducto {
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
   * Ruta de un icono incluido o dirección `https` de una imagen.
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
