import { Routes } from '@angular/router';

import { PRODUCTOS_ROUTES } from './presentation/productos/productos.routes';

/**
 * Rutas de la aplicación; una dirección desconocida muestra la página de no encontrada.
 */
export const routes: Routes = [
  ...PRODUCTOS_ROUTES,
  {
    path: '**',
    title: 'noEncontrada.titulo',
    loadComponent: () =>
      import('./presentation/aplicacion/pagina-no-encontrada/pagina-no-encontrada.component').then(
        (m) => m.PaginaNoEncontradaComponent,
      ),
  },
];
