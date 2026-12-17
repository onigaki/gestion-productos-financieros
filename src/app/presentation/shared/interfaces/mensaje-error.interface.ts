/**
 * Mensaje de error de un campo, listo para traducir.
 */
export interface MensajeError {
  /**
   * Clave de traducción.
   */
  clave: string;
  /**
   * Valores que completan el texto.
   */
  parametros?: object;
}
