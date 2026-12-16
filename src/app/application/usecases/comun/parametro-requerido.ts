import { HttpStatusCode } from '@angular/common/http';
import { throwError } from 'rxjs';

import { ExcepcionClienteError, MENSAJES_ERROR } from '@domain';

/**
 * Error para cuando falta la entrada de un caso de uso.
 *
 * @remarks
 * Se entrega dentro del Observable para que la pantalla pueda capturarlo.
 *
 * @returns Un Observable que falla con {@link ExcepcionClienteError}.
 */
export const parametroRequerido = () =>
  throwError(
    () => new ExcepcionClienteError(HttpStatusCode.BadRequest, MENSAJES_ERROR.parametroRequerido),
  );
