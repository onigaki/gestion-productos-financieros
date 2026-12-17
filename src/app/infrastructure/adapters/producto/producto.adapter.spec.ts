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

  it('lista los productos que llegan en data, enviando authorId', async () => {
    const resultado = firstValueFrom(adapter.obtenerProductos());
    const llamada = http.expectOne('/bp/products');
    llamada.flush({ data: [entity] });

    expect(llamada.request.headers.get('authorId')).toBe('1001');
    await expect(resultado).resolves.toEqual([entity]);
  });

  it('crea el producto', async () => {
    const resultado = firstValueFrom(adapter.crearProducto({ body: entity }));
    const llamada = http.expectOne('/bp/products');
    llamada.flush({ message: 'Product added successfully', data: entity });

    expect(llamada.request.method).toBe('POST');
    expect(llamada.request.body).toEqual(entity);
    await expect(resultado).resolves.toBeUndefined();
  });

  it('actualiza el producto con su id en la ruta', async () => {
    const resultado = firstValueFrom(adapter.actualizarProducto({ body: entity }));
    const llamada = http.expectOne('/bp/products/trj-crd');
    llamada.flush({ message: 'Product updated successfully', data: entity });

    expect(llamada.request.method).toBe('PUT');
    expect(llamada.request.body).toEqual(entity);
    await expect(resultado).resolves.toBeUndefined();
  });

  it('elimina por id, codificado en la ruta', async () => {
    const resultado = firstValueFrom(adapter.eliminarProducto('a/b'));
    const llamada = http.expectOne('/bp/products/a%2Fb');
    llamada.flush({ message: 'Product removed successfully' });

    expect(llamada.request.method).toBe('DELETE');
    await expect(resultado).resolves.toBeUndefined();
  });

  it('verifica si un id existe', async () => {
    const resultado = firstValueFrom(adapter.verificarProducto('trj-crd'));
    http.expectOne('/bp/products/verification/trj-crd').flush(true);

    await expect(resultado).resolves.toBe(true);
  });

  it.each([
    [400, 'errores.datosInvalidos'],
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
