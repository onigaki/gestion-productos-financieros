import { throwError } from 'rxjs';

import { CodigoEstado, ExcepcionClienteError, MENSAJES_ERROR } from '@domain';

/**
 * Error para cuando falta la entrada de un caso de uso; se entrega dentro del Observable
 * para que la pantalla pueda capturarlo.
 *
 * @returns Un Observable que falla con {@link ExcepcionClienteError}.
 */
export const parametroRequerido = () =>
  throwError(
    () =>
      new ExcepcionClienteError(CodigoEstado.SolicitudInvalida, MENSAJES_ERROR.parametroRequerido),
  );
