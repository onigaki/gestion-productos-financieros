import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Separación entre el botón y el menú, en píxeles.
 */
const SEPARACION = 4;

/**
 * Menú desplegable con las acciones de un producto.
 *
 * @remarks
 * Usa el atributo nativo `popover`, que lo cierra con Escape o al hacer clic fuera y lo dibuja
 * sobre la tabla. Se abre a la izquierda del botón y se recorre con las flechas.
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

  /**
   * Botón que abre el menú.
   */
  private readonly boton = viewChild.required<ElementRef<HTMLElement>>('boton');

  /**
   * Coloca el menú a la izquierda de su botón antes de mostrarlo.
   *
   * @param menu - Elemento que se va a mostrar.
   */
  protected ubicar(menu: HTMLElement): void {
    const { top, left } = this.boton().nativeElement.getBoundingClientRect();

    menu.style.top = `${top}px`;
    menu.style.right = `${document.documentElement.clientWidth - left + SEPARACION}px`;
  }

  /**
   * Al abrirse, evita que el menú se salga por abajo y enfoca la primera opción.
   *
   * @param evento - Cambio de estado del menú.
   * @param menu - Elemento del menú.
   */
  protected alAbrir(evento: Event, menu: HTMLElement): void {
    if ((evento as ToggleEvent).newState !== 'open') return;

    const { bottom, height } = menu.getBoundingClientRect();
    const limite = window.innerHeight - SEPARACION;
    if (bottom > limite) menu.style.top = `${limite - height}px`;

    this.opciones(menu)[0]?.focus();
  }

  /**
   * Mueve el foco entre las opciones con las flechas, Inicio y Fin.
   *
   * @param evento - Tecla pulsada.
   * @param menu - Elemento del menú.
   */
  protected navegar(evento: KeyboardEvent, menu: HTMLElement): void {
    const opciones = this.opciones(menu);
    const actual = opciones.indexOf(document.activeElement as HTMLElement);
    const destino: Record<string, number> = {
      ArrowDown: (actual + 1) % opciones.length,
      ArrowUp: (actual - 1 + opciones.length) % opciones.length,
      Home: 0,
      End: opciones.length - 1,
    };

    if (!(evento.key in destino)) return;
    evento.preventDefault();
    opciones[destino[evento.key]].focus();
  }

  /**
   * Opciones del menú que pueden recibir el foco.
   *
   * @param menu - Elemento del menú.
   * @returns Las opciones en el orden en que se muestran.
   */
  private opciones(menu: HTMLElement): HTMLElement[] {
    return [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')];
  }
}
