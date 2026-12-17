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
    @use 'responsive' as r;

    .cabecera {
      position: relative;
      display: flex;
      justify-content: center;
      padding: 1rem;
      background: var(--color-superficie);
    }

    .cabecera__marca {
      display: flex;
    }

    .cabecera__idiomas {
      position: absolute;
      right: 1rem;

      button {
        min-width: 2rem;
        min-height: 2rem;
        border: 0;
        background: none;
        cursor: pointer;

        &[aria-pressed='true'] {
          font-weight: 700;
          text-decoration: underline;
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
