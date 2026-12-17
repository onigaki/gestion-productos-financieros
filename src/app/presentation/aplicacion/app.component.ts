import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AvisosComponent } from './avisos';
import { CabeceraComponent } from './cabecera/cabecera.component';

/**
 * Componente raíz: cabecera y zona donde se muestran las pantallas.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CabeceraComponent, AvisosComponent],
  template: `
    <app-cabecera />
    <main class="pagina">
      <router-outlet />
    </main>
    <app-avisos />
  `,
  styles: `
    @use 'responsive' as r;

    .pagina {
      max-width: 75rem;
      margin: 0 auto;
      padding: 1rem;

      @include r.movil {
        padding: 0.75rem;
      }
    }
  `,
})
export class AppComponent {}
