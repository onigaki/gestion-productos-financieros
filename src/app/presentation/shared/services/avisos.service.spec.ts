import { TestBed } from '@angular/core/testing';

import { DURACION_AVISO } from '../const';
import { AvisosService } from './avisos.service';

describe('AvisosService', () => {
  let avisos: AvisosService;

  beforeEach(() => {
    jest.useFakeTimers();
    avisos = TestBed.inject(AvisosService);
  });

  afterEach(() => jest.useRealTimers());

  it('muestra el aviso y lo cierra cuando pasa su tiempo', () => {
    avisos.mostrar('creado', { nombre: 'Tarjeta' });

    expect(avisos.visibles()).toEqual([
      expect.objectContaining({ clave: 'avisos.creado', parametros: { nombre: 'Tarjeta' } }),
    ]);

    jest.advanceTimersByTime(DURACION_AVISO);

    expect(avisos.visibles()).toEqual([]);
  });

  it('un aviso nuevo reemplaza al anterior y reinicia el tiempo', () => {
    avisos.mostrar('creado');
    jest.advanceTimersByTime(DURACION_AVISO - 1000);
    avisos.mostrar('eliminado');
    jest.advanceTimersByTime(DURACION_AVISO - 1000);

    expect(avisos.visibles()).toEqual([expect.objectContaining({ clave: 'avisos.eliminado' })]);
  });

  it('en pausa no se cierra y al reanudar usa el tiempo que faltaba', () => {
    avisos.mostrar('creado');
    jest.advanceTimersByTime(2000);
    avisos.pausar();
    avisos.pausar();
    jest.advanceTimersByTime(DURACION_AVISO * 2);

    expect(avisos.visibles()).toHaveLength(1);

    avisos.reanudar();
    avisos.reanudar();
    jest.advanceTimersByTime(DURACION_AVISO - 2001);
    expect(avisos.visibles()).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(avisos.visibles()).toEqual([]);
  });

  it('reanudar sin aviso no hace nada', () => {
    avisos.reanudar();
    jest.advanceTimersByTime(DURACION_AVISO);

    expect(avisos.visibles()).toEqual([]);
  });
});
