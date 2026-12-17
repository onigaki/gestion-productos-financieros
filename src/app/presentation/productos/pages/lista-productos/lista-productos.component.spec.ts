import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';
import { ExcepcionClienteError, ProductoModel } from '@domain';

import { ListaProductosComponent } from './lista-productos.component';

const crear = (numero: number, nombre = `Producto ${numero}`) =>
  new ProductoModel({
    id: `prd-${numero}`,
    nombre,
    descripcion: 'Descripción',
    logo: 'logo.png',
    fechaLiberacion: '2027-01-01',
    fechaRevision: '2028-01-01',
  });

const productos = [
  crear(1, 'Tarjeta de crédito'),
  ...Array.from({ length: 11 }, (_, i) => crear(i + 2)),
];

describe('ListaProductosComponent', () => {
  const obtenerProductos = jest.fn<Observable<ProductoModel[]>, []>();
  const eliminarProducto = jest.fn<Observable<void>, [string]>();

  const montar = () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: IProductoInteractor, useValue: { obtenerProductos, eliminarProducto } },
      ],
    });
    const fixture = TestBed.createComponent(ListaProductosComponent);
    const elemento: HTMLElement = fixture.nativeElement;
    const filas = () => elemento.querySelectorAll('tbody tr');

    return { fixture, elemento, filas };
  };

  beforeEach(() => {
    obtenerProductos.mockReset().mockReturnValue(of(productos));
    eliminarProducto.mockReset().mockReturnValue(of(undefined));
    // jsdom no implementa el elemento dialog modal.
    HTMLDialogElement.prototype.showModal = jest.fn();
  });

  it('muestra filas de precarga mientras carga', () => {
    obtenerProductos.mockReturnValue(new Subject<ProductoModel[]>());
    const { fixture, elemento } = montar();
    fixture.detectChanges();

    expect(elemento.querySelectorAll('.precarga')).toHaveLength(5);
  });

  it('muestra cinco productos con sus fechas y la cantidad de resultados', async () => {
    const { fixture, elemento, filas } = montar();
    await fixture.whenStable();

    expect(filas()).toHaveLength(5);
    expect(filas()[0].textContent).toContain('01/01/2027');
    expect(elemento.querySelector('.pie')?.textContent).toContain('5 productos.resultados');
  });

  it('cambia la cantidad de registros', async () => {
    const { fixture, elemento, filas } = montar();
    await fixture.whenStable();
    const selector = elemento.querySelector('select') as HTMLSelectElement;

    selector.value = '10';
    selector.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(filas()).toHaveLength(10);
  });

  it.each([
    ['CREDITO', 1, 'Tarjeta de crédito'],
    ['no existe', 1, 'productos.sinResultados'],
  ])('al buscar "%s" filtra el listado', async (texto, cantidad, esperado) => {
    const { fixture, elemento, filas } = montar();
    await fixture.whenStable();
    const buscador = elemento.querySelector('input') as HTMLInputElement;

    buscador.value = texto;
    buscador.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(filas()).toHaveLength(cantidad);
    expect(filas()[0].textContent).toContain(esperado);
  });

  it('abre la edición desde el menú de la fila', async () => {
    const { fixture, elemento } = montar();
    const navegar = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await fixture.whenStable();

    elemento.querySelector<HTMLElement>('.menu')?.dispatchEvent(new Event('beforetoggle'));
    elemento.querySelector<HTMLButtonElement>('.opcion--editar')?.click();

    expect(navegar).toHaveBeenCalledWith(['/productos', 'prd-1', 'editar']);
  });

  describe('al eliminar', () => {
    const pedir = async () => {
      const montado = montar();
      await montado.fixture.whenStable();
      montado.elemento.querySelector<HTMLButtonElement>('.opcion--eliminar')?.click();
      await montado.fixture.whenStable();
      const boton = (clase: string) =>
        montado.elemento.querySelector<HTMLButtonElement>(`dialog ${clase}`)!;

      return { ...montado, boton };
    };

    it('pide confirmación con el nombre del producto', async () => {
      const { elemento } = await pedir();

      expect(elemento.querySelector('dialog')?.textContent).toContain('eliminacion.mensaje');
      expect(eliminarProducto).not.toHaveBeenCalled();
    });

    it('al cancelar cierra el aviso sin eliminar', async () => {
      const { fixture, elemento, boton } = await pedir();

      boton('.boton--secundario').click();
      await fixture.whenStable();

      expect(elemento.querySelector('dialog')).toBeNull();
      expect(eliminarProducto).not.toHaveBeenCalled();
    });

    it('al pulsar Escape cierra el aviso sin eliminar', async () => {
      const { fixture, elemento } = await pedir();

      elemento.querySelector('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }));
      await fixture.whenStable();

      expect(elemento.querySelector('dialog')).toBeNull();
    });

    it('al confirmar elimina el producto y lo quita del listado', async () => {
      const { fixture, elemento, filas, boton } = await pedir();

      boton('.boton--primario').click();
      await fixture.whenStable();

      expect(eliminarProducto).toHaveBeenCalledWith('prd-1');
      expect(elemento.querySelector('dialog')).toBeNull();
      expect(filas()[0].textContent).not.toContain('Tarjeta de crédito');
      expect(obtenerProductos).toHaveBeenCalledTimes(1);
    });

    it('si falla mantiene el aviso y muestra el error', async () => {
      eliminarProducto.mockReturnValue(
        throwError(() => new ExcepcionClienteError(404, 'errores.noEncontrado')),
      );
      const { fixture, elemento, boton } = await pedir();

      boton('.boton--primario').click();
      await fixture.whenStable();

      expect(elemento.querySelector('dialog [role="alert"]')?.textContent).toContain(
        'errores.noEncontrado',
      );
      expect(boton('.boton--primario').disabled).toBe(false);
    });
  });

  it('muestra las iniciales si el logo no carga', async () => {
    const { fixture, elemento } = montar();
    await fixture.whenStable();

    elemento.querySelector('img')?.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(elemento.querySelector('span.logo')?.textContent).toBe('TD');
  });

  it.each([
    [new ExcepcionClienteError(0, 'errores.sinConexion'), 'errores.sinConexion'],
    [new Error('otro'), 'errores.inesperado'],
  ])('muestra el error y permite reintentar', async (error, clave) => {
    obtenerProductos.mockReturnValueOnce(throwError(() => error));
    const { fixture, elemento, filas } = montar();
    await fixture.whenStable();

    expect(elemento.querySelector('[role="alert"]')?.textContent).toContain(clave);

    elemento.querySelector<HTMLButtonElement>('.reintentar')?.click();
    await fixture.whenStable();

    expect(filas()).toHaveLength(5);
  });
});
