import { DOCUMENT, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { filter, map } from 'rxjs';

/**
 * Cabecera con la marca y el selector de idioma.
 *
 * @remarks
 * El selector de idioma solo aparece en el listado, para no cambiar de idioma a mitad de un formulario.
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
      @if (enInicio()) {
        <div
          class="cabecera__idiomas"
          role="group"
          [attr.aria-label]="'cabecera.idioma' | translate"
        >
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
      }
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
    }

    // En móvil no hay espacio para centrar la marca junto al selector: va a la izquierda.
    .cabecera:has(.cabecera__idiomas) {
      @include responsive.movil {
        grid-template-columns: 1fr auto;

        .cabecera__marca {
          grid-column: 1;
          justify-self: start;
        }
      }
    }

    .cabecera__marca {
      display: flex;
      grid-column: 2;
      border-radius: var(--radio-sm);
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
  private readonly router = inject(Router);

  /**
   * Idiomas disponibles.
   */
  protected readonly idiomas = ['es', 'en'] as const;
  /**
   * Idioma seleccionado.
   */
  protected readonly actual = signal<string>('es');
  /**
   * Indica si se muestra el listado, la única pantalla donde se puede cambiar de idioma.
   */
  protected readonly enInicio = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map(({ urlAfterRedirects }) => this.esInicio(urlAfterRedirects)),
    ),
    { initialValue: this.esInicio(this.router.url) },
  );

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

  /**
   * Comprueba si una dirección corresponde al listado, sin tener en cuenta sus parámetros.
   *
   * @param url - Dirección de la aplicación.
   * @returns `true` si es la pantalla de inicio.
   */
  private esInicio(url: string): boolean {
    return !this.router.parseUrl(url).root.hasChildren();
  }
}
