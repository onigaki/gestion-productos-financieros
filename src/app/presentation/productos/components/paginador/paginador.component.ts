import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Flechas y puntos para moverse entre las páginas de un listado.
 *
 * @remarks
 * Con muchas páginas cambia los puntos por la posición en números, para no ocupar más de una línea.
 */
@Component({
  selector: 'app-paginador',
  imports: [TranslatePipe],
  templateUrl: './paginador.component.html',
  styleUrl: './paginador.component.scss',
})
export class PaginadorComponent {
  /**
   * Página actual, empezando en cero.
   */
  public readonly pagina = input.required<number>();
  /**
   * Cantidad total de páginas.
   */
  public readonly totalPaginas = input.required<number>();

  /**
   * Se emite con la página elegida, empezando en cero.
   */
  public readonly cambiar = output<number>();

  /**
   * Máximo de páginas que se muestran como puntos.
   */
  protected readonly maximoPuntos = 7;
  /**
   * Índices de las páginas.
   */
  protected readonly paginas = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, indice) => indice),
  );
}
