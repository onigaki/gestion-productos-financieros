/**
 * Error de la aplicación que puede mostrarse al usuario.
 */
export class ExcepcionClienteError extends Error {
  /**
   * Crea el error con su código y el mensaje que verá el usuario.
   */
  public constructor(
    /**
     * Código de estado asociado al error.
     */
    public readonly status: number,
    /**
     * Clave de traducción del mensaje para el usuario.
     */
    public readonly claveMensaje: string,
  ) {
    super(claveMensaje);
    this.name = 'ExcepcionClienteError';
  }
}
