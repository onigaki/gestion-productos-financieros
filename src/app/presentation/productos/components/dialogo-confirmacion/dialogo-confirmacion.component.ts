import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { MensajeError } from '../../../shared/interfaces';

/**
 * Ventana modal que pide confirmar una acción.
 *
 * @remarks
 * Se muestra al crearse y usa el elemento nativo `dialog`, que bloquea el resto de la página.
 * Quien la usa decide cuándo crearla y destruirla; al destruirse devuelve el foco al elemento
 * que lo tenía antes de abrirse, si sigue en la página.
 */
@Component({
  selector: 'app-dialogo-confirmacion',
  imports: [TranslatePipe],
  templateUrl: './dialogo-confirmacion.component.html',
  styleUrl: './dialogo-confirmacion.component.scss',
})
export class DialogoConfirmacionComponent {
  /**
   * Pregunta que se muestra.
   */
  public readonly mensaje = input.required<MensajeError>();
  /**
   * Indica si la acción confirmada sigue en curso.
   */
  public readonly procesando = input(false);
  /**
   * Clave de traducción del error de la acción, si falló.
   */
  public readonly claveError = input<string | null>(null);

  /**
   * Se emite al confirmar.
   */
  public readonly confirmar = output<void>();
  /**
   * Se emite al cancelar, con el botón, con Escape.
   */
  public readonly cancelar = output<void>();

  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  public constructor() {
    const anterior = inject(DOCUMENT).activeElement;

    afterNextRender(() => this.dialogo().nativeElement.showModal());
    inject(DestroyRef).onDestroy(() => {
      if (anterior instanceof HTMLElement && anterior.isConnected) anterior.focus();
    });
  }
}
