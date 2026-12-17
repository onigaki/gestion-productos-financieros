import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Pantalla para las direcciones que no existen, con un enlace de vuelta al listado.
 */
@Component({
  selector: 'app-pagina-no-encontrada',
  imports: [RouterLink, TranslatePipe],
  template: `
    <section class="panel">
      <p class="codigo" aria-hidden="true">404</p>
      <h1>{{ 'noEncontrada.titulo' | translate }}</h1>
      <p class="mensaje">{{ 'noEncontrada.mensaje' | translate }}</p>
      <a class="boton boton--primario" routerLink="/">{{ 'noEncontrada.volver' | translate }}</a>
    </section>
  `,
  styles: `
    @use 'responsive' as r;

    :host {
      display: block;
      padding-top: 2.5rem;

      @include r.movil {
        padding-top: 1rem;
      }
    }

    .panel {
      display: flex;
      flex-direction: column;
      align-items: center;
      max-width: 32rem;
      margin: 0 auto;
      padding: 2.5rem 1.5rem;
      border-radius: var(--radio-lg);
      background: var(--color-superficie);
      box-shadow: var(--sombra-sm);
      text-align: center;
    }

    // El código lleva debajo una franja con el color de acento de la marca.
    .codigo {
      margin: 0 0 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 0.3rem solid var(--color-acento);
      color: var(--color-primario);
      font-size: 4.5rem;
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.04em;
    }

    h1 {
      margin: 0;
      color: var(--color-texto);
      font-size: 1.375rem;
    }

    .mensaje {
      max-width: 22rem;
      margin: 0.5rem 0 1.75rem;
      color: var(--color-secundario);
      font-size: 0.875rem;
    }
  `,
})
export class PaginaNoEncontradaComponent {}
