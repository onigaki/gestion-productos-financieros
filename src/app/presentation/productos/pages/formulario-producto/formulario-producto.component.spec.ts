import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';
import { ExcepcionClienteError, ProductoModel } from '@domain';

import { aFechaTexto, sumarUnAnio } from '../../../shared/utils';
import { AvisosService } from '../../../shared/services';
import { FormularioProductoComponent } from './formulario-producto.component';

const hoy = aFechaTexto();
const valido = {
  id: 'nuevo-1',
  nombre: 'Tarjeta nueva',
  descripcion: 'Descripción suficientemente larga',
  logo: 'assets/imagenes/productos/inversion.svg',
  fechaLiberacion: hoy,
};

const guardado = new ProductoModel({
  ...valido,
  id: 'trj-crd',
  fechaRevision: sumarUnAnio(hoy),
});

describe('FormularioProductoComponent', () => {
  const interactor = {
    crearProducto: jest.fn<Observable<void>, [object]>(),
    verificarProducto: jest.fn<Observable<boolean>, [string]>(),
    obtenerProducto: jest.fn<Observable<ProductoModel>, [string]>(),
    actualizarProducto: jest.fn<Observable<void>, [object]>(),
  };

  const montar = async (idRuta?: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: IProductoInteractor, useValue: interactor },
      ],
    });
    const navegar = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(FormularioProductoComponent);
    fixture.componentRef.setInput('id', idRuta);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    const campo = (id: string) => elemento.querySelector(`#${id}`) as HTMLInputElement;
    const enviar = () => elemento.querySelector('[type="submit"]') as HTMLButtonElement;
    const error = (id: string) => elemento.querySelector(`#${id}-error`)?.textContent?.trim();

    const escribirLogo = (direccion: string) => {
      const entrada = elemento.querySelector<HTMLInputElement>('app-selector-logo input')!;
      entrada.value = direccion;
      entrada.dispatchEvent(new Event('input'));
      elemento
        .querySelector('app-selector-logo .panel')!
        .dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed' }));
    };

    const escribir = async (valores: Record<string, string>) => {
      for (const [id, valor] of Object.entries(valores)) {
        if (id === 'logo') {
          escribirLogo(valor);
          continue;
        }
        campo(id).value = valor;
        campo(id).dispatchEvent(new Event('input'));
        campo(id).dispatchEvent(new Event('blur'));
      }
      /** Deja pasar la espera de la verificación del identificador. */
      await new Promise((resolver) => setTimeout(resolver, 350));
      await fixture.whenStable();
    };

    return { fixture, elemento, campo, enviar, error, escribir, navegar };
  };

  beforeEach(() => {
    interactor.crearProducto.mockReset().mockReturnValue(of(undefined));
    interactor.verificarProducto.mockReset().mockReturnValue(of(false));
    interactor.obtenerProducto.mockReset().mockReturnValue(of(guardado));
    interactor.actualizarProducto.mockReset().mockReturnValue(of(undefined));
  });

  it('empieza sin errores, con el envío y la fecha de revisión deshabilitados', async () => {
    const { elemento, campo, enviar } = await montar();

    expect(elemento.querySelectorAll('[role="alert"]')).toHaveLength(0);
    expect(enviar().disabled).toBe(true);
    expect(campo('fechaRevision').disabled).toBe(true);
  });

  it.each([
    ['id', '', 'validaciones.requerido'],
    ['id', 'ab', 'validaciones.minimo'],
    ['id', 'identificador', 'validaciones.maximo'],
    ['nombre', 'abcd', 'validaciones.minimo'],
    ['nombre', '     ', 'validaciones.requerido'],
    ['descripcion', 'corta', 'validaciones.minimo'],
    ['descripcion', 'a'.repeat(201), 'validaciones.maximo'],
    ['id', 'a b', 'validaciones.idNoValido'],
    ['logo', '', 'validaciones.requerido'],
    ['logo', 'http://ejemplo.com/logo.png', 'validaciones.logoInvalido'],
    ['logo', 'no es una direccion', 'validaciones.logoInvalido'],
    ['logo', 'https://ejemplo.com/pagina.html', 'validaciones.logoNoImagen'],
    ['logo', 'https://ejemplo.com/', 'validaciones.logoNoImagen'],
    ['logo', `https://ejemplo.com/${'a'.repeat(500)}.png`, 'validaciones.maximo'],
    ['fechaLiberacion', '2020-01-01', 'validaciones.fechaPasada'],
  ])('el campo %s con "%s" muestra %s', async (id, valor, clave) => {
    const { error, escribir } = await montar();

    await escribir({ [id]: valor });

    expect(error(id)).toBe(clave);
  });

  it.each([
    [of(true), 'validaciones.idNoValido'],
    [throwError(() => new Error()), 'validaciones.verificacionFallida'],
  ])('avisa si el identificador no pasa la verificación', async (respuesta, clave) => {
    interactor.verificarProducto.mockReturnValue(respuesta);
    const { error, escribir, enviar } = await montar();

    await escribir(valido);

    expect(error('id')).toBe(clave);
    expect(enviar().disabled).toBe(true);
  });

  it('calcula la revisión, guarda el producto y vuelve al listado', async () => {
    const { campo, enviar, escribir, navegar } = await montar();
    await escribir(valido);

    expect(campo('fechaRevision').value).toBe(sumarUnAnio(hoy));
    enviar().click();

    expect(interactor.crearProducto).toHaveBeenCalledWith({
      ...valido,
      fechaRevision: sumarUnAnio(hoy),
    });
    expect(navegar).toHaveBeenCalledWith('/');
    expect(TestBed.inject(AvisosService).visibles()).toEqual([
      expect.objectContaining({ clave: 'avisos.creado', parametros: { nombre: valido.nombre } }),
    ]);
  });

  it.each([
    [new ExcepcionClienteError(400, 'errores.solicitudInvalida'), 'errores.solicitudInvalida'],
    [new Error(), 'errores.inesperado'],
  ])('muestra el error al guardar', async (fallo, clave) => {
    interactor.crearProducto.mockReturnValue(throwError(() => fallo));
    const { fixture, elemento, enviar, escribir, navegar } = await montar();
    await escribir(valido);

    enviar().click();
    await fixture.whenStable();

    expect(elemento.querySelector('.error')?.textContent).toContain(clave);
    expect(navegar).not.toHaveBeenCalled();
    expect(TestBed.inject(AvisosService).visibles()).toEqual([]);
  });

  it('guarda el logo con la dirección de internet escrita en el selector', async () => {
    const { enviar, escribir } = await montar();

    await escribir({ ...valido, logo: 'https://ejemplo.com/logo.png' });
    enviar().click();

    expect(interactor.crearProducto).toHaveBeenCalledWith(
      expect.objectContaining({ logo: 'https://ejemplo.com/logo.png' }),
    );
  });

  it('reiniciar limpia los campos y los errores', async () => {
    const { fixture, elemento, campo, escribir } = await montar();
    await escribir({ ...valido, nombre: 'ab' });

    elemento.querySelector<HTMLButtonElement>('.boton--secundario')?.click();
    await fixture.whenStable();

    expect(campo('nombre').value).toBe('');
    expect(campo('fechaRevision').value).toBe('');
    expect(elemento.querySelectorAll('[role="alert"]')).toHaveLength(0);
  });

  describe('al editar', () => {
    it('carga los datos y bloquea el identificador sin verificarlo', async () => {
      const { campo, enviar } = await montar('trj-crd');

      expect(campo('id').disabled).toBe(true);
      expect(campo('id').value).toBe('trj-crd');
      expect(campo('nombre').value).toBe(guardado.nombre);
      expect(enviar().disabled).toBe(false);
      expect(interactor.verificarProducto).not.toHaveBeenCalled();
    });

    it('actualiza el producto y vuelve al listado', async () => {
      const { enviar, escribir, navegar } = await montar('trj-crd');
      await escribir({ nombre: 'Nombre cambiado' });

      enviar().click();

      expect(interactor.actualizarProducto).toHaveBeenCalledWith({
        ...guardado,
        nombre: 'Nombre cambiado',
      });
      expect(interactor.crearProducto).not.toHaveBeenCalled();
      expect(navegar).toHaveBeenCalledWith('/');
      expect(TestBed.inject(AvisosService).visibles()).toEqual([
        expect.objectContaining({
          clave: 'avisos.actualizado',
          parametros: { nombre: 'Nombre cambiado' },
        }),
      ]);
    });

    it('muestra los errores de los datos guardados que ya no son válidos', async () => {
      interactor.obtenerProducto.mockReturnValue(
        of(new ProductoModel({ ...guardado, nombre: 'abc' })),
      );
      const { error } = await montar('trj-crd');

      expect(error('nombre')).toBe('validaciones.minimo');
    });

    it('conserva una liberación ya pasada, pero no acepta cambiarla por otra fecha pasada', async () => {
      interactor.obtenerProducto.mockReturnValue(
        of(new ProductoModel({ ...guardado, fechaLiberacion: '2020-01-01' })),
      );
      const { error, escribir, enviar } = await montar('trj-crd');

      expect(error('fechaLiberacion')).toBeUndefined();
      expect(enviar().disabled).toBe(false);

      await escribir({ fechaLiberacion: '2020-01-02' });

      expect(error('fechaLiberacion')).toBe('validaciones.fechaPasada');
      expect(enviar().disabled).toBe(true);
    });

    it('reiniciar recupera los datos guardados', async () => {
      const { fixture, elemento, campo, escribir } = await montar('trj-crd');
      await escribir({ nombre: 'Otro nombre' });

      elemento.querySelector<HTMLButtonElement>('.boton--secundario')?.click();
      await fixture.whenStable();

      expect(campo('nombre').value).toBe(guardado.nombre);
      expect(campo('id').value).toBe('trj-crd');
    });

    it('avisa si el producto no se puede consultar', async () => {
      interactor.obtenerProducto.mockReturnValue(
        throwError(() => new ExcepcionClienteError(404, 'errores.noEncontrado')),
      );
      const { elemento } = await montar('otro');

      expect(elemento.querySelector('[role="alert"]')?.textContent).toContain(
        'errores.noEncontrado',
      );
      expect(elemento.querySelector('form')).toBeNull();
    });
  });
});
