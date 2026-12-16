/**
 * Envoltura del dato de entrada de un caso de uso.
 *
 * @typeParam T - Tipo del dato envuelto.
 */
export class Param<T> {
  public constructor(
    /**
     * Dato que recibe el caso de uso.
     */
    public readonly payload: T,
  ) {}
}
