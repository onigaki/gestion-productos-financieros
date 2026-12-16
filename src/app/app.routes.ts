import { Routes } from '@angular/router';

import { PRODUCTOS_ROUTES } from './presentation/productos/productos.routes';

/**
 * Rutas de la aplicación; una dirección desconocida lleva al inicio.
 */
export const routes: Routes = [...PRODUCTOS_ROUTES, { path: '**', redirectTo: '' }];
