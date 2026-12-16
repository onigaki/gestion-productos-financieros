import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { EnvironmentProviders } from '@angular/core';

import { authorIdInterceptor } from '../../interceptors/author-id.interceptor';
import { errorInterceptor } from '../../interceptors/error.interceptor';

/**
 * Registra el cliente HTTP con sus interceptores.
 *
 * @returns Los proveedores de HTTP.
 */
export const provideCore = (): EnvironmentProviders =>
  provideHttpClient(withInterceptors([authorIdInterceptor, errorInterceptor]));
