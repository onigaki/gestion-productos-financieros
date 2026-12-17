import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { AvisosService } from '../../shared/services';

/**
 * Zona fija, abajo de la pantalla, donde aparecen los avisos sin mover el contenido.
 *
 * @remarks
 * La zona existe desde el inicio para que los lectores de pantalla anuncien cada aviso nuevo.
 */
@Component({
  selector: 'app-avisos',
  imports: [TranslatePipe],
  template: `
    <div class="zona" role="status" aria-live="polite">
      @for (aviso of avisos.visibles(); track aviso.id) {
        <div
          class="aviso"
          [class]="'aviso--' + aviso.tipo"
          (pointerenter)="avisos.pausar()"
          (pointerleave)="avisos.reanudar()"
          (focusin)="avisos.pausar()"
          (focusout)="avisos.reanudar()"
        >
          <svg class="icono" viewBox="0 0 24 24" aria-hidden="true">
            @switch (aviso.tipo) {
              @case ('creado') {
                <path d="M12 6v12M6 12h12" />
              }
              @case ('actualizado') {
                <path d="m14.5 6.5 3 3M7 17l1-4 8-8 3 3-8 8-4 1Z" />
              }
              @case ('eliminado') {
                <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 11v5M13.5 11v5" />
              }
            }
          </svg>
          <p class="mensaje">{{ aviso.clave | translate: aviso.parametros }}</p>
          <button
            type="button"
            class="cerrar"
            [attr.aria-label]="'avisos.cerrar' | translate"
            (click)="avisos.cerrar()"
            (keydown.escape)="avisos.cerrar()"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m7 7 10 10M17 7 7 17" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    @use 'responsive' as r;

    .zona {
      position: fixed;
      right: 1.5rem;
      bottom: 1.5rem;
      z-index: 10;
      width: min(24rem, calc(100% - 3rem));
      pointer-events: none;

      @include r.movil {
        right: 0.75rem;
        bottom: 0.75rem;
        width: calc(100% - 1.5rem);
      }
    }

    // Cada acción tiene su color y su icono, así el color nunca es la única señal.
    .aviso {
      --tono: var(--color-primario);
      --tono-suave: var(--color-primario-suave);

      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.875rem 0.75rem 0.875rem 1rem;
      border-left: 0.25rem solid var(--tono);
      border-radius: var(--radio-md);
      background: var(--color-superficie);
      box-shadow: var(--sombra-lg);
      pointer-events: auto;
      animation: entrar 220ms ease-out;
    }

    .aviso--actualizado {
      --tono: var(--color-exito);
      --tono-suave: var(--color-exito-suave);
    }

    .aviso--eliminado {
      --tono: var(--color-peligro);
      --tono-suave: var(--color-peligro-suave);
    }

    .icono {
      flex: none;
      width: 1.75rem;
      height: 1.75rem;
      padding: 0.3rem;
      border-radius: 50%;
      background: var(--tono-suave);
      fill: none;
      stroke: var(--tono);
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-width: 2;
    }

    .mensaje {
      flex: 1;
      margin: 0;
      color: var(--color-texto);
      font-size: 0.875rem;
      overflow-wrap: anywhere;
    }

    .cerrar {
      display: grid;
      flex: none;
      place-items: center;
      width: 2rem;
      height: 2rem;
      border: 0;
      border-radius: 50%;
      background: transparent;
      cursor: pointer;
      transition: background var(--transicion);

      &:hover {
        background: var(--color-secundario-suave);
      }

      svg {
        width: 1rem;
        height: 1rem;
        stroke: var(--color-secundario);
        stroke-linecap: round;
        stroke-width: 2;
      }

      @include r.movil {
        width: 2.75rem;
        height: 2.75rem;
      }
    }

    @keyframes entrar {
      from {
        opacity: 0;
        transform: translateY(0.75rem);
      }
    }
  `,
})
export class AvisosComponent {
  /**
   * Servicio con el aviso visible.
   */
  protected readonly avisos = inject(AvisosService);
}
