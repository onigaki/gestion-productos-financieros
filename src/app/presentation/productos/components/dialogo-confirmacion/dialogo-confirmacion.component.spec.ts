import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { DialogoConfirmacionComponent } from './dialogo-confirmacion.component';

@Component({
  imports: [DialogoConfirmacionComponent],
  template: `
    <button id="origen" type="button">Eliminar</button>
    @if (abierto()) {
      <app-dialogo-confirmacion [mensaje]="{ clave: 'pregunta' }" />
    }
  `,
})
class AnfitrionComponent {
  public readonly abierto = signal(false);
}

describe('DialogoConfirmacionComponent', () => {
  beforeEach(() => {
    /** jsdom no implementa el elemento dialog modal. */
    HTMLDialogElement.prototype.showModal = jest.fn();
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
  });

  afterEach(() => document.body.replaceChildren());

  const montar = async () => {
    const fixture = TestBed.createComponent(AnfitrionComponent);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const origen = fixture.nativeElement.querySelector('#origen') as HTMLButtonElement;
    origen.focus();
    fixture.componentInstance.abierto.set(true);
    await fixture.whenStable();

    return { fixture, origen };
  };

  it('se muestra como ventana modal al crearse', async () => {
    await montar();

    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
  });

  it('al cerrarse devuelve el foco al elemento que lo tenía', async () => {
    const { fixture, origen } = await montar();
    (fixture.nativeElement.querySelector('dialog button') as HTMLButtonElement).focus();

    fixture.componentInstance.abierto.set(false);
    await fixture.whenStable();

    expect(document.activeElement).toBe(origen);
  });

  it('no mueve el foco si ese elemento ya no está en la página', async () => {
    const { fixture, origen } = await montar();
    origen.remove();

    fixture.componentInstance.abierto.set(false);
    await fixture.whenStable();

    expect(document.activeElement).not.toBe(origen);
  });
});
