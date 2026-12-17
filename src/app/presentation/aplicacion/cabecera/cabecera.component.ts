import { DOCUMENT, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

/**
 * Cabecera con la marca y el selector de idioma.
 */
@Component({
  selector: 'app-cabecera',
  imports: [RouterLink, TranslatePipe],
  template: `
    <header class="cabecera">
      <a class="cabecera__marca" routerLink="/">
        <img
          src="assets/imagenes/marca/logo-pichincha.png"
          alt="Banco Pichincha"
          width="162"
          height="40"
        />
      </a>
      <div class="cabecera__idiomas" role="group" [attr.aria-label]="'cabecera.idioma' | translate">
        @for (idioma of idiomas; track idioma) {
          <button
            type="button"
            [attr.aria-pressed]="idioma === actual()"
            (click)="cambiarIdioma(idioma)"
          >
            {{ idioma.toUpperCase() }}
          </button>
        }
      </div>
    </header>
  `,
  styles: `
    @use 'responsive';

    // Tres columnas: la marca queda centrada aunque el selector de idioma ocupe la derecha.
    .cabecera {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      padding: 1rem;
      background: var(--color-superficie);
      box-shadow: var(--sombra-sm);

      // En móvil no hay espacio para centrar la marca: va a la izquierda.
      @include responsive.movil {
        grid-template-columns: 1fr auto;
      }
    }

    .cabecera__marca {
      display: flex;
      grid-column: 2;
      border-radius: var(--radio-sm);

      @include responsive.movil {
        grid-column: 1;
        justify-self: start;
      }
    }

    // Selector segmentado: la opción activa se ve como una píldora elevada.
    .cabecera__idiomas {
      display: flex;
      justify-self: end;
      padding: 0.1875rem;
      border-radius: var(--radio-pildora);
      background: var(--color-secundario-suave);

      button {
        min-width: 2.25rem;
        min-height: 2rem;
        padding: 0 0.5rem;
        border: 0;
        border-radius: var(--radio-pildora);
        background: none;
        color: var(--color-secundario);
        font-size: 0.75rem;
        font-weight: 600;
        cursor: pointer;
        transition:
          background var(--transicion),
          color var(--transicion);

        &:hover {
          color: var(--color-primario);
        }

        &[aria-pressed='true'] {
          background: var(--color-superficie);
          box-shadow: var(--sombra-sm);
          color: var(--color-primario);
        }
      }
    }
  `,
})
export class CabeceraComponent {
  private readonly traductor = inject(TranslateService);
  private readonly documento = inject(DOCUMENT);

  /**
   * Idiomas disponibles.
   */
  protected readonly idiomas = ['es', 'en'] as const;
  /**
   * Idioma seleccionado.
   */
  protected readonly actual = signal<string>('es');

  /**
   * Cambia el idioma de la aplicación y lo indica en la página para los lectores de pantalla.
   *
   * @param idioma - Código del idioma elegido.
   */
  protected cambiarIdioma(idioma: string): void {
    this.traductor.use(idioma);
    this.actual.set(idioma);
    this.documento.documentElement.lang = idioma;
  }
}
