import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Pantalla para registrar o editar un producto.
 */
@Component({
  selector: 'app-formulario-producto',
  imports: [TranslatePipe],
  template: `<h1>
    {{ (id() ? 'formulario.tituloEdicion' : 'formulario.tituloRegistro') | translate }}
  </h1>`,
})
export class FormularioProductoComponent {
  /**
   * Identificador tomado de la ruta; solo existe al editar.
   */
  readonly id = input<string>();
}
