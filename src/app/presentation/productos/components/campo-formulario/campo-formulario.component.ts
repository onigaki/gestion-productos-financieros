import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { MensajeError } from '../../../shared/interfaces';

/**
 * Etiqueta, control y mensaje de error de un campo.
 */
@Component({
  selector: 'app-campo-formulario',
  imports: [TranslatePipe],
  template: `
    <label [for]="para()">{{ etiqueta() | translate }}</label>
    <ng-content />
    @if (error(); as mensaje) {
      <small [id]="para() + '-error'" role="alert">
        {{ mensaje.clave | translate: mensaje.parametros }}
      </small>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-size: 0.8125rem;
    }

    label {
      font-weight: 700;
    }

    small {
      color: var(--color-peligro);
    }
  `,
  host: { '[class.con-error]': '!!error()' },
})
export class CampoFormularioComponent {
  /**
   * Clave de traducción de la etiqueta.
   */
  public readonly etiqueta = input.required<string>();
  /**
   * Identificador del control asociado.
   */
  public readonly para = input.required<string>();
  /**
   * Error que se muestra, si lo hay.
   */
  public readonly error = input<MensajeError | null>(null);
}
