/**
 * Error de la aplicación que puede mostrarse al usuario.
 */
export class ExcepcionClienteError extends Error {
  public constructor(
    /**
     * Código HTTP asociado al error.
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
