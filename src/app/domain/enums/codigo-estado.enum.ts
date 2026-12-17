/**
 * Códigos de estado con los que la aplicación clasifica sus propios errores.
 */
export enum CodigoEstado {
  /**
   * Falta un dato o no es válido.
   */
  SolicitudInvalida = 400,
  /**
   * El recurso pedido no existe.
   */
  NoEncontrado = 404,
}
