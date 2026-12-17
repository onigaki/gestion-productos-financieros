import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';
import { ProductoModel } from '@domain';

import { DialogoConfirmacionComponent } from '../../components/dialogo-confirmacion';
import { TablaProductosComponent } from '../../components/tabla-productos';
import { claveDeError, filtrarProductos } from '../../shared/utils';

/**
 * Pantalla con el listado, la búsqueda y la cantidad de productos.
 */
@Component({
  selector: 'app-lista-productos',
  imports: [RouterLink, TranslatePipe, TablaProductosComponent, DialogoConfirmacionComponent],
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

    return error ? claveDeError(error) : null;
  });

  /**
   * Producto pendiente de confirmar su eliminación.
   */
  protected readonly porEliminar = signal<ProductoModel | null>(null);
  /**
   * Indica si hay una eliminación en curso.
   */
  protected readonly eliminando = signal(false);
  /**
   * Clave de traducción del error al eliminar, si lo hubo.
   */
  protected readonly claveErrorEliminar = signal<string | null>(null);

  /**
   * Abre el formulario de edición de un producto.
   *
   * @param producto - Producto elegido.
   */
  protected editar({ id }: ProductoModel): void {
    this.router.navigate(['/productos', id, 'editar']);
  }

  /**
   * Elimina el producto y lo quita del listado sin volver a consultarlo.
   *
   * @param producto - Producto confirmado.
   */
  protected eliminar({ id }: ProductoModel): void {
    this.eliminando.set(true);
    this.claveErrorEliminar.set(null);

    this.iProductoInteractor
      .eliminarProducto(id)
      .pipe(finalize(() => this.eliminando.set(false)))
      .subscribe({
        next: () => {
          this.productos.update((todos) => todos?.filter((producto) => producto.id !== id));
          this.porEliminar.set(null);
        },
        error: (error: unknown) => this.claveErrorEliminar.set(claveDeError(error)),
      });
  }

  /**
   * Cierra la confirmación sin eliminar nada.
   */
  protected cancelarEliminacion(): void {
    this.porEliminar.set(null);
    this.claveErrorEliminar.set(null);
  }
}
