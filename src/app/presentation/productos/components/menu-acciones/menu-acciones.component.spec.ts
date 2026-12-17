import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { MenuAccionesComponent } from './menu-acciones.component';

describe('MenuAccionesComponent', () => {
  const montar = async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(MenuAccionesComponent);
    fixture.componentRef.setInput('idProducto', 'trj-crd');
    await fixture.whenStable();
    document.body.appendChild(fixture.nativeElement);
    const elemento: HTMLElement = fixture.nativeElement;
    const menu = elemento.querySelector<HTMLElement>('.menu')!;
    const opciones = [...elemento.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
    const abrir = () =>
      menu.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }));
    const tecla = (key: string) => menu.dispatchEvent(new KeyboardEvent('keydown', { key }));

    return { fixture, elemento, menu, opciones, abrir, tecla };
  };

  afterEach(() => document.body.replaceChildren());

  it('se ubica a la izquierda del botón para no tapar la fila siguiente', async () => {
    const { elemento, menu } = await montar();
    jest
      .spyOn(elemento.querySelector('.disparador')!, 'getBoundingClientRect')
      .mockReturnValue({ top: 100, left: 900 } as DOMRect);

    menu.dispatchEvent(new Event('beforetoggle'));

    expect(menu.style.top).toBe('100px');
    expect(menu.style.right).toBe(`${document.documentElement.clientWidth - 900 + 4}px`);
  });

  it('al abrirse enfoca la primera opción y no se sale por abajo', async () => {
    const { menu, opciones, abrir } = await montar();
    jest
      .spyOn(menu, 'getBoundingClientRect')
      .mockReturnValue({ bottom: window.innerHeight + 50, height: 80 } as DOMRect);

    abrir();

    expect(document.activeElement).toBe(opciones[0]);
    expect(menu.style.top).toBe(`${window.innerHeight - 4 - 80}px`);
  });

  it('no hace nada al cerrarse', async () => {
    const { menu, opciones } = await montar();

    menu.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed' }));

    expect(document.activeElement).not.toBe(opciones[0]);
  });

  it('recorre las opciones con las flechas, Inicio y Fin', async () => {
    const { opciones, abrir, tecla } = await montar();
    abrir();

    tecla('ArrowDown');
    expect(document.activeElement).toBe(opciones[1]);
    tecla('ArrowDown');
    expect(document.activeElement).toBe(opciones[0]);
    tecla('ArrowUp');
    expect(document.activeElement).toBe(opciones[1]);
    tecla('Home');
    expect(document.activeElement).toBe(opciones[0]);
    tecla('End');
    expect(document.activeElement).toBe(opciones[1]);
    tecla('a');
    expect(document.activeElement).toBe(opciones[1]);
  });

  it('emite la acción elegida', async () => {
    const { fixture, opciones } = await montar();
    const editar = jest.fn();
    const eliminar = jest.fn();
    fixture.componentInstance.editar.subscribe(editar);
    fixture.componentInstance.eliminar.subscribe(eliminar);

    opciones[0].click();
    opciones[1].click();

    expect(editar).toHaveBeenCalledTimes(1);
    expect(eliminar).toHaveBeenCalledTimes(1);
  });
});
