import {
  Component,
  ElementRef,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';
import { ProductoModel } from '@domain';

import { AvisosService } from '../../../shared/services';

import { DialogoConfirmacionComponent } from '../../components/dialogo-confirmacion';
import { PaginadorComponent } from '../../components/paginador';
import { TablaProductosComponent } from '../../components/tabla-productos';
import { claveDeError, filtrarProductos } from '../../../shared/utils';

/**
 * Distancia mínima, en píxeles, para que un deslizamiento cambie de página.
 */
const DESLIZAMIENTO_MINIMO = 50;

/**
 * Pantalla con el listado, la búsqueda y la cantidad de productos.
 */
@Component({
  selector: 'app-lista-productos',
  imports: [
    RouterLink,
    TranslatePipe,
    TablaProductosComponent,
    DialogoConfirmacionComponent,
    PaginadorComponent,
  ],
  templateUrl: './lista-productos.component.html',
  styleUrl: './lista-productos.component.scss',
})
export class ListaProductosComponent {
  private readonly iProductoInteractor = inject(IProductoInteractor);
  private readonly router = inject(Router);
  private readonly avisos = inject(AvisosService);
  /**
   * Campo de búsqueda.
   */
  private readonly buscador = viewChild.required<ElementRef<HTMLInputElement>>('buscador');
  /**
   * Posición horizontal donde empezó el último toque.
   */
  private inicioDeslizamiento = 0;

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
   * Productos que coinciden con la búsqueda.
   */
  protected readonly filtrados = computed(() =>
    filtrarProductos(this.productos.hasValue() ? this.productos.value() : [], this.busqueda()),
  );
  /**
   * Cantidad de páginas según los registros por página; al menos una.
   */
  protected readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.filtrados().length / this.cantidad())),
  );
  /**
   * Página elegida, empezando en cero; vuelve a la primera al buscar o cambiar la cantidad.
   */
  private readonly paginaElegida = linkedSignal({
    source: () => [this.busqueda(), this.cantidad()],
    computation: () => 0,
  });
  /**
   * Página que se muestra; nunca pasa de la última, por ejemplo tras eliminar un producto.
   */
  protected readonly pagina = computed(() =>
    Math.min(this.paginaElegida(), this.totalPaginas() - 1),
  );
  /**
   * Productos de la página que se muestra.
   */
  protected readonly visibles = computed(() => {
    const inicio = this.pagina() * this.cantidad();

    return this.filtrados().slice(inicio, inicio + this.cantidad());
  });
  /**
   * Sentido del último cambio de página; orienta la animación de las filas.
   */
  protected readonly sentido = signal<1 | -1>(1);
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
   * Borra la búsqueda y deja el cursor en el buscador para escribir otra.
   */
  protected limpiarBusqueda(): void {
    this.busqueda.set('');
    this.buscador().nativeElement.focus();
  }

  /**
   * Muestra otra página del listado.
   *
   * @param pagina - Página elegida, empezando en cero.
   */
  protected irAPagina(pagina: number): void {
    if (pagina < 0 || pagina >= this.totalPaginas()) return;

    this.sentido.set(pagina > this.pagina() ? 1 : -1);
    this.paginaElegida.set(pagina);
  }

  /**
   * Guarda dónde empieza un deslizamiento con el dedo.
   *
   * @param evento - Inicio del toque.
   */
  protected empezarDeslizamiento(evento: TouchEvent): void {
    this.inicioDeslizamiento = evento.changedTouches[0].clientX;
  }

  /**
   * Cambia de página si el dedo se deslizó lo suficiente hacia un lado.
   *
   * @param evento - Fin del toque.
   */
  protected terminarDeslizamiento(evento: TouchEvent): void {
    const recorrido = evento.changedTouches[0].clientX - this.inicioDeslizamiento;

    if (Math.abs(recorrido) >= DESLIZAMIENTO_MINIMO) {
      this.irAPagina(this.pagina() + (recorrido < 0 ? 1 : -1));
    }
  }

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
  protected eliminar({ id, nombre }: ProductoModel): void {
    this.eliminando.set(true);
    this.claveErrorEliminar.set(null);

    this.iProductoInteractor
      .eliminarProducto(id)
      .pipe(finalize(() => this.eliminando.set(false)))
      .subscribe({
        next: () => {
          this.productos.update((todos) => todos?.filter((producto) => producto.id !== id));
          this.porEliminar.set(null);
          this.avisos.mostrar('eliminado', { nombre });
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
