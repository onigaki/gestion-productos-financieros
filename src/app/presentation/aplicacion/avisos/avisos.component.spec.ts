import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { AvisosComponent } from './avisos.component';
import { AvisosService } from '../../shared/services';

describe('AvisosComponent', () => {
  const montar = async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(AvisosComponent);
    const avisos = TestBed.inject(AvisosService);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    const aviso = () => elemento.querySelector<HTMLElement>('.aviso');

    return { fixture, avisos, elemento, aviso };
  };

  it('tiene una zona de anuncios aunque no haya avisos', async () => {
    const { elemento, aviso } = await montar();

    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
    expect(aviso()).toBeNull();
  });

  it('muestra el mensaje y se cierra con el botón o con Escape', async () => {
    const { fixture, avisos, aviso } = await montar();

    avisos.mostrar('eliminado');
    await fixture.whenStable();
    expect(aviso()?.textContent).toContain('avisos.eliminado');

    aviso()?.querySelector('button')?.click();
    await fixture.whenStable();
    expect(aviso()).toBeNull();

    avisos.mostrar('creado');
    await fixture.whenStable();
    aviso()
      ?.querySelector('button')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(aviso()).toBeNull();
  });

  it.each(['creado', 'actualizado', 'eliminado'] as const)(
    'el aviso %s tiene su propio color e icono',
    async (tipo) => {
      const { fixture, avisos, aviso } = await montar();

      avisos.mostrar(tipo);
      await fixture.whenStable();

      expect(aviso()?.classList).toContain('aviso');
      expect(aviso()?.classList).toContain(`aviso--${tipo}`);
      expect(aviso()?.querySelector('.icono path')).not.toBeNull();
      avisos.cerrar();
    },
  );

  it('pausa la cuenta con el puntero o el foco encima', async () => {
    const { fixture, avisos, aviso } = await montar();
    const pausar = jest.spyOn(avisos, 'pausar');
    const reanudar = jest.spyOn(avisos, 'reanudar');
    avisos.mostrar('creado');
    await fixture.whenStable();

    for (const tipo of ['pointerenter', 'focusin']) aviso()?.dispatchEvent(new Event(tipo));
    for (const tipo of ['pointerleave', 'focusout']) aviso()?.dispatchEvent(new Event(tipo));

    expect(pausar).toHaveBeenCalledTimes(2);
    expect(reanudar).toHaveBeenCalledTimes(3);
    avisos.cerrar();
  });
});
