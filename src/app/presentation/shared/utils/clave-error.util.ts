import { ExcepcionClienteError, MENSAJES_ERROR } from '@domain';

/**
 * Obtiene el mensaje que se muestra ante un fallo.
 *
 * @param error - Error recibido.
 * @returns La clave de traducción; una genérica si el error no es de la aplicación.
 */
export const claveDeError = (error: unknown): string =>
  error instanceof ExcepcionClienteError ? error.claveMensaje : MENSAJES_ERROR.inesperado;
