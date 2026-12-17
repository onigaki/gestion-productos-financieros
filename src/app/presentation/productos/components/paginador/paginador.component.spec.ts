import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { PaginadorComponent } from './paginador.component';

describe('PaginadorComponent', () => {
  const montar = async (pagina: number, totalPaginas: number) => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(PaginadorComponent);
    fixture.componentRef.setInput('pagina', pagina);
    fixture.componentRef.setInput('totalPaginas', totalPaginas);
    const cambiar = jest.fn();
    fixture.componentInstance.cambiar.subscribe(cambiar);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    const flechas = elemento.querySelectorAll<HTMLButtonElement>('.flecha');

    return { elemento, cambiar, anterior: flechas[0], siguiente: flechas[1] };
  };

  it('en la primera página bloquea la flecha anterior y avanza con la siguiente', async () => {
    const { anterior, siguiente, cambiar } = await montar(0, 3);

    expect(anterior.disabled).toBe(true);
    siguiente.click();

    expect(cambiar).toHaveBeenCalledWith(1);
  });

  it('en la última página bloquea la flecha siguiente y retrocede con la anterior', async () => {
    const { anterior, siguiente, cambiar } = await montar(2, 3);

    expect(siguiente.disabled).toBe(true);
    anterior.click();

    expect(cambiar).toHaveBeenCalledWith(1);
  });

  it('marca la página actual y salta a la página de un punto', async () => {
    const { elemento, cambiar } = await montar(1, 3);
    const puntos = elemento.querySelectorAll<HTMLButtonElement>('.punto');

    expect(puntos).toHaveLength(3);
    expect(puntos[1].getAttribute('aria-current')).toBe('page');

    puntos[2].click();

    expect(cambiar).toHaveBeenCalledWith(2);
  });

  it('con pocas páginas no muestra la posición en números', async () => {
    const { elemento } = await montar(0, 3);

    expect(elemento.querySelector('.posicion')).toBeNull();
  });

  it('con muchas páginas cambia los puntos por la posición en números', async () => {
    const { elemento } = await montar(0, 9);

    expect(elemento.querySelector('.puntos')).toBeNull();
    expect(elemento.querySelector('.posicion')?.textContent?.trim()).toBe('1 / 9');
  });
});
