import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

/**
 * Traduce el título de cada ruta y lo actualiza al cambiar de idioma.
 */
@Injectable()
export class TituloTraducidoStrategy extends TitleStrategy {
  private readonly titulo = inject(Title);
  private readonly traductor = inject(TranslateService);
  /**
   * Suscripción al título de la ruta anterior; se cancela al navegar.
   */
  private suscripcion?: Subscription;

  /**
   * Aplica el título de la ruta activa.
   *
   * @param estado - Estado actual del enrutador.
   */
  public updateTitle(estado: RouterStateSnapshot): void {
    const clave = this.buildTitle(estado);
    this.suscripcion?.unsubscribe();

    if (clave) {
      this.suscripcion = this.traductor
        .stream(clave)
        .subscribe((texto: string) => this.titulo.setTitle(texto));
    }
  }
}
