import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideTranslateService } from '@ngx-translate/core';

import { LOGOS_SUGERIDOS } from '../../../shared/const';
import { SelectorLogoComponent } from './selector-logo.component';

@Component({
  imports: [ReactiveFormsModule, SelectorLogoComponent],
  template: `<app-selector-logo idControl="logo" [formControl]="control" />`,
})
class AnfitrionComponent {
  public readonly control = new FormControl('', { nonNullable: true });
}

describe('SelectorLogoComponent', () => {
  const montar = async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(AnfitrionComponent);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    const panel = elemento.querySelector<HTMLElement>('.panel')!;
    /** jsdom no implementa el atributo popover. */
    panel.hidePopover = jest.fn();

    return { fixture, elemento, panel, control: fixture.componentInstance.control };
  };

  it('ofrece los iconos incluidos', async () => {
    const { elemento } = await montar();

    expect(elemento.querySelectorAll('.opcion')).toHaveLength(LOGOS_SUGERIDOS.length);
    expect(elemento.querySelector('.titulo--vacio')).not.toBeNull();
  });

  it('al elegir un icono escribe su ruta y cierra el panel', async () => {
    const { fixture, elemento, panel, control } = await montar();

    elemento.querySelector<HTMLButtonElement>('.opcion')!.click();
    await fixture.whenStable();

    expect(control.value).toBe(LOGOS_SUGERIDOS[0].ruta);
    expect(panel.hidePopover).toHaveBeenCalled();
    expect(elemento.querySelector('.opcion[aria-pressed="true"]')).not.toBeNull();
  });

  it('admite una dirección propia y la muestra en el campo de texto', async () => {
    const { fixture, elemento, control } = await montar();
    const entrada = elemento.querySelector<HTMLInputElement>('.direccion input')!;

    entrada.value = ' https://ejemplo.com/logo.png ';
    entrada.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(control.value).toBe('https://ejemplo.com/logo.png');
    expect(elemento.querySelector('.titulo')?.textContent).toBe('https://ejemplo.com/logo.png');
  });

  it('al cerrar el panel marca el campo como visitado', async () => {
    const { panel, control } = await montar();

    panel.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }));
    expect(control.touched).toBe(false);

    panel.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed' }));
    expect(control.touched).toBe(true);
  });

  it('se deshabilita junto con el control', async () => {
    const { fixture, elemento, control } = await montar();

    control.disable();
    await fixture.whenStable();

    expect(elemento.querySelector<HTMLButtonElement>('.disparador')!.disabled).toBe(true);
  });
});
