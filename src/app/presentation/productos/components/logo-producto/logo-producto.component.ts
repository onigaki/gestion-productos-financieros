import { Component, computed, input, linkedSignal } from '@angular/core';

/**
 * Logo del producto; si la imagen no carga, muestra sus iniciales.
 */
@Component({
  selector: 'app-logo-producto',
  template: `
    @if (fallo()) {
      <span class="logo" aria-hidden="true">{{ iniciales() }}</span>
    } @else {
      <img
        class="logo"
        [src]="url()"
        [alt]="nombre()"
        width="36"
        height="36"
        loading="lazy"
        (error)="fallo.set(true)"
      />
    }
  `,
  styles: `
    .logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
      background: var(--color-avatar);
      color: var(--color-superficie);
      font-size: 0.875rem;
      object-fit: cover;
    }
  `,
})
export class LogoProductoComponent {
  /**
   * Dirección de la imagen.
   */
  public readonly url = input.required<string>();
  /**
   * Nombre del producto.
   */
  public readonly nombre = input.required<string>();

  /**
   * Indica si la imagen no se pudo cargar; se reinicia al cambiar la dirección.
   */
  protected readonly fallo = linkedSignal({ source: this.url, computation: () => false });
  /**
   * Iniciales de las dos primeras palabras del nombre que empiezan con letra.
   */
  protected readonly iniciales = computed(() =>
    this.nombre()
      .split(/\s+/)
      .filter((palabra) => /^\p{Letter}/u.test(palabra))
      .slice(0, 2)
      .map((palabra) => palabra.charAt(0).toUpperCase())
      .join(''),
  );
}
