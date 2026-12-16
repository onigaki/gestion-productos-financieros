import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';
import { ExcepcionClienteError } from '@domain';

import { aFechaTexto, sumarUnAnio } from '../../shared/utils';
import { FormularioProductoComponent } from './formulario-producto.component';

const hoy = aFechaTexto();
const valido = {
  id: 'nuevo-1',
  nombre: 'Tarjeta nueva',
  descripcion: 'Descripción suficientemente larga',
  logo: 'logo.svg',
  fechaLiberacion: hoy,
};

describe('FormularioProductoComponent', () => {
  const interactor = {
    crearProducto: jest.fn<Observable<void>, [object]>(),
    verificarProducto: jest.fn<Observable<boolean>, [string]>(),
  };

  const montar = async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: IProductoInteractor, useValue: interactor },
      ],
    });
    const navegar = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(FormularioProductoComponent);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    const campo = (id: string) => elemento.querySelector(`#${id}`) as HTMLInputElement;
    const enviar = () => elemento.querySelector('[type="submit"]') as HTMLButtonElement;
    const error = (id: string) => elemento.querySelector(`#${id}-error`)?.textContent?.trim();

    const escribir = async (valores: Record<string, string>) => {
      for (const [id, valor] of Object.entries(valores)) {
        campo(id).value = valor;
        campo(id).dispatchEvent(new Event('input'));
        campo(id).dispatchEvent(new Event('blur'));
      }
      // Deja pasar la espera de la verificación del identificador.
      await new Promise((resolver) => setTimeout(resolver, 350));
      await fixture.whenStable();
    };

    return { fixture, elemento, campo, enviar, error, escribir, navegar };
  };

  beforeEach(() => {
    interactor.crearProducto.mockReset().mockReturnValue(of(undefined));
    interactor.verificarProducto.mockReset().mockReturnValue(of(false));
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
    ['logo', '', 'validaciones.requerido'],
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
  });

  it('sugiere los iconos en el logo y admite una dirección de internet', async () => {
    const { elemento, campo, enviar, escribir } = await montar();

    expect(campo('logo').getAttribute('list')).toBe('logos-sugeridos');
    expect(elemento.querySelectorAll('#logos-sugeridos option')).toHaveLength(6);

    await escribir({ ...valido, logo: 'https://ejemplo.com/logo.png' });
    enviar().click();

    expect(interactor.crearProducto).toHaveBeenCalledWith(
      expect.objectContaining({ logo: 'https://ejemplo.com/logo.png' }),
    );
  });

  it('al elegir una sugerencia por su título escribe la ruta del icono', async () => {
    const { elemento, campo, escribir } = await montar();
    const opcion = elemento.querySelector<HTMLOptionElement>('#logos-sugeridos option');

    await escribir({ logo: opcion?.value ?? '' });

    expect(campo('logo').value).toBe('assets/imagenes/productos/tarjeta-credito.svg');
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
});
