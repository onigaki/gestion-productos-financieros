import { Routes } from '@angular/router';

/**
 * Carga diferida del formulario, compartido entre alta y edición.
 */
const cargarFormulario = () =>
  import('./pages/formulario-producto/formulario-producto.component').then(
    (m) => m.FormularioProductoComponent,
  );

/**
 * Rutas de las pantallas de productos.
 */
export const PRODUCTOS_ROUTES: Routes = [
  {
    path: '',
    title: 'productos.titulo',
    loadComponent: () =>
      import('./pages/lista-productos/lista-productos.component').then(
        (m) => m.ListaProductosComponent,
      ),
  },
  { path: 'productos/nuevo', title: 'formulario.tituloRegistro', loadComponent: cargarFormulario },
  {
    path: 'productos/:id/editar',
    title: 'formulario.tituloEdicion',
    loadComponent: cargarFormulario,
  },
];
