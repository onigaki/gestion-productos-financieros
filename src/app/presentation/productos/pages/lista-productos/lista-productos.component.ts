import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { IProductoInteractor } from '@application/interactors/contracts';
import { ExcepcionClienteError, MENSAJES_ERROR, ProductoModel } from '@domain';

import { TablaProductosComponent } from '../../components/tabla-productos';
import { filtrarProductos } from '../../shared/utils';

/**
 * Pantalla con el listado, la búsqueda y la cantidad de productos.
 */
@Component({
  selector: 'app-lista-productos',
  imports: [RouterLink, TranslatePipe, TablaProductosComponent],
  templateUrl: './lista-productos.component.html',
  styleUrl: './lista-productos.component.scss',
})
export class ListaProductosComponent {
  private readonly iProductoInteractor = inject(IProductoInteractor);
  private readonly router = inject(Router);

  /**
   * Opciones de cantidad de registros.
   */
  protected readonly cantidades = [5, 10, 20] as const;
  /**
   * Texto buscado.
   */
  protected readonly busqueda = signal('');
  /**
   * Cantidad máxima de registros visibles.
   */
  protected readonly cantidad = signal<number>(this.cantidades[0]);
  /**
   * Consulta de productos, con su estado de carga y error.
   */
  protected readonly productos = rxResource({
    stream: () => this.iProductoInteractor.obtenerProductos(),
  });
  /**
   * Productos que coinciden con la búsqueda, limitados a la cantidad elegida.
   */
  protected readonly visibles = computed(() => {
    const todos = this.productos.hasValue() ? this.productos.value() : [];

    return filtrarProductos(todos, this.busqueda()).slice(0, this.cantidad());
  });
  /**
   * Clave de traducción del error de la consulta, si lo hay.
   */
  protected readonly claveError = computed(() => {
    const error = this.productos.error();

    if (!error) return null;

    return error instanceof ExcepcionClienteError ? error.claveMensaje : MENSAJES_ERROR.inesperado;
  });

  /**
   * Abre el formulario de edición de un producto.
   *
   * @param producto - Producto elegido.
   */
  protected editar({ id }: ProductoModel): void {
    this.router.navigate(['/productos', id, 'editar']);
  }
}
