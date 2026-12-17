import {
  HttpErrorResponse,
  HttpEventType,
  HttpInterceptorFn,
  HttpStatusCode,
} from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';

import { ExcepcionClienteError, MENSAJES_ERROR } from '@domain';

import { environment } from '../../../environments/environment';

/**
 * Clave del mensaje que corresponde a cada código HTTP; el 0 indica que no hubo conexión.
 */
const MENSAJE_POR_ESTADO: Readonly<Record<number, string>> = {
  0: MENSAJES_ERROR.sinConexion,
  [HttpStatusCode.PartialContent]: MENSAJES_ERROR.datosInvalidos,
  [HttpStatusCode.BadRequest]: MENSAJES_ERROR.solicitudInvalida,
  [HttpStatusCode.Unauthorized]: MENSAJES_ERROR.sinPermisos,
  [HttpStatusCode.Forbidden]: MENSAJES_ERROR.accesoDenegado,
  [HttpStatusCode.TooManyRequests]: MENSAJES_ERROR.demasiadasSolicitudes,
  [HttpStatusCode.NotFound]: MENSAJES_ERROR.noEncontrado,
};

/**
 * Crea el error de la aplicación a partir del código HTTP.
 *
 * @param status - Código HTTP de la respuesta.
 * @returns El error con su clave de mensaje.
 */
const toError = (status: number) =>
  new ExcepcionClienteError(status, MENSAJE_POR_ESTADO[status] ?? MENSAJES_ERROR.inesperado);

/**
 * Convierte los fallos de la API en {@link ExcepcionClienteError}; las peticiones ajenas a
 * la API, como las traducciones, pasan sin cambios.
 *
 * @remarks
 * La API responde 206 ante datos inválidos y HttpClient lo trata como éxito, por eso
 * también se convierte en error.
 */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(environment.apiUrl)) {
    return next(request);
  }

  return next(request).pipe(
    map((event) => {
      if (event.type === HttpEventType.Response && event.status === HttpStatusCode.PartialContent) {
        throw toError(event.status);
      }
      return event;
    }),
    catchError((error: unknown) =>
      throwError(() => (error instanceof HttpErrorResponse ? toError(error.status) : error)),
    ),
  );
};
