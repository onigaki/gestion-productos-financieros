/**
 * Envoltura del dato de entrada de un caso de uso.
 *
 * @typeParam T - Tipo del dato envuelto.
 */
export class Param<T> {
  /**
   * Envuelve el dato que recibirá el caso de uso.
   */
  public constructor(
    /**
     * Dato que recibe el caso de uso.
     */
    public readonly payload: T,
  ) {}
}
