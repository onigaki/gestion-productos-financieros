import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Pantalla con el listado de productos.
 */
@Component({
  selector: 'app-lista-productos',
  imports: [TranslatePipe],
  template: `<h1>{{ 'productos.titulo' | translate }}</h1>`,
})
export class ListaProductosComponent {}
