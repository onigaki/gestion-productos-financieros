import { HttpInterceptorFn } from '@angular/common/http';

import { environment } from '../../../environments/environment';

/**
 * Agrega el encabezado `authorId` a las peticiones dirigidas a la API.
 */
export const authorIdInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(environment.apiUrl)) {
    return next(request);
  }

  return next(request.clone({ setHeaders: { authorId: environment.authorId } }));
};
