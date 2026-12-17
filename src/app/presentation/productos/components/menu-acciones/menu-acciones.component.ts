import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Menú desplegable con las acciones de un producto.
 *
 * @remarks
 * Usa el atributo nativo `popover`, que cierra el menú con Escape o al hacer clic fuera
 * y lo dibuja por encima de la tabla sin que esta lo recorte.
 */
@Component({
  selector: 'app-menu-acciones',
  imports: [TranslatePipe],
  templateUrl: './menu-acciones.component.html',
  styleUrl: './menu-acciones.component.scss',
})
export class MenuAccionesComponent {
  /**
   * Identificador del producto; distingue el menú de cada fila.
   */
  public readonly idProducto = input.required<string>();
  /**
   * Se emite al elegir la opción de editar.
   */
  public readonly editar = output<void>();
  /**
   * Se emite al elegir la opción de eliminar.
   */
  public readonly eliminar = output<void>();

  private readonly boton = viewChild.required<ElementRef<HTMLElement>>('boton');

  /**
   * Coloca el menú debajo de su botón antes de mostrarlo.
   *
   * @param menu - Elemento que se va a mostrar.
   */
  protected ubicar(menu: HTMLElement): void {
    const { bottom, right } = this.boton().nativeElement.getBoundingClientRect();

    menu.style.top = `${bottom}px`;
    menu.style.right = `${document.documentElement.clientWidth - right}px`;
  }
}
