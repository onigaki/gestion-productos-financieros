import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { IProductoAdapter } from '@application';
import { ProductoEntity } from '@domain';

import { provideData } from '../../data-ioc/data.ioc';

const entity: ProductoEntity = {
  id: 'trj-crd',
  name: 'Tarjeta',
  description: 'Tarjeta de consumo',
  logo: 'logo.png',
  date_release: '2027-02-01',
  date_revision: '2028-02-01',
};

describe('ProductoAdapter', () => {
  let adapter: IProductoAdapter;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideData(), provideHttpClientTesting()] });
    adapter = TestBed.inject(IProductoAdapter);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista los productos enviando authorId', async () => {
    const resultado = firstValueFrom(adapter.obtenerProductos());
    const llamada = http.expectOne('/bp/products');
    llamada.flush([entity]);

    expect(llamada.request.headers.get('authorId')).toBe('1001');
    await expect(resultado).resolves.toEqual([entity]);
  });

  it.each([
    ['crearProducto', 'POST'],
    ['actualizarProducto', 'PUT'],
  ] as const)('%s envía el producto', async (action, method) => {
    const resultado = firstValueFrom(adapter[action]({ body: entity }));
    const llamada = http.expectOne('/bp/products');
    llamada.flush({});

    expect(llamada.request.method).toBe(method);
    expect(llamada.request.body).toEqual(entity);
    await expect(resultado).resolves.toBeUndefined();
  });

  it('elimina por id', async () => {
    const resultado = firstValueFrom(adapter.eliminarProducto('trj-crd'));
    const llamada = http.expectOne('/bp/products?id=trj-crd');
    llamada.flush('Product successfully removed');

    expect(llamada.request.method).toBe('DELETE');
    await expect(resultado).resolves.toBeUndefined();
  });

  it('verifica si un id existe', async () => {
    const resultado = firstValueFrom(adapter.verificarProducto('trj-crd'));
    http.expectOne('/bp/products/verification?id=trj-crd').flush(true);

    await expect(resultado).resolves.toBe(true);
  });

  it.each([
    [206, 'errores.datosInvalidos'],
    [403, 'errores.accesoDenegado'],
    [404, 'errores.noEncontrado'],
    [429, 'errores.demasiadasSolicitudes'],
    [500, 'errores.inesperado'],
  ])('traduce el estado %i a la clave %s', async (status, claveMensaje) => {
    const resultado = firstValueFrom(adapter.crearProducto({ body: entity }));
    http.expectOne('/bp/products').flush({}, { status, statusText: 'Error' });

    await expect(resultado).rejects.toMatchObject({ status, claveMensaje });
  });

  it('no envía authorId a direcciones ajenas a la API', () => {
    TestBed.inject(HttpClient).get('assets/i18n/es.json').subscribe();
    const llamada = http.expectOne('assets/i18n/es.json');
    llamada.flush({});

    expect(llamada.request.headers.has('authorId')).toBe(false);
  });

  it('no convierte los fallos de direcciones ajenas a la API', async () => {
    const resultado = firstValueFrom(TestBed.inject(HttpClient).get('assets/i18n/xx.json'));
    http.expectOne('assets/i18n/xx.json').flush(null, { status: 404, statusText: 'Not Found' });

    await expect(resultado).rejects.toBeInstanceOf(HttpErrorResponse);
  });
});
