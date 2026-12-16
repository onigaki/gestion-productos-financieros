/**
 * Contrato de un caso de uso: una sola acción del negocio.
 *
 * @typeParam TParam - Tipo del parámetro de entrada.
 * @typeParam TResult - Tipo del resultado.
 */
export interface Usecase<TParam, TResult> {
  /**
   * Ejecuta la acción.
   *
   * @param param - Entrada; se omite en las acciones que no la necesitan.
   * @returns El resultado de la acción.
   */
  execute(param?: TParam): TResult;
}
