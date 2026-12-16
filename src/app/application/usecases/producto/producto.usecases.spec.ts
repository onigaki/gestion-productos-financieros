import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';

import { IProductoAdapter } from '@application/adapters/contracts';
import { IProductoInteractor } from '@application/interactors/contracts';
import { ProductoInteractor } from '@application/interactors/implementations';
import { IProductoRepository } from '@application/repositories/contracts';
import { ProductoRepository } from '@application/repositories/implementations';
import { ProductoEntity, ProductoModel } from '@domain';

import { DeleteProductoUseCase } from './delete-producto.usecase';
import { GetProductoUseCase } from './get-producto.usecase';
import { GetProductosUseCase } from './get-productos.usecase';
import { GetVerificacionProductoUseCase } from './get-verificacion-producto.usecase';
import { PostProductoUseCase } from './post-producto.usecase';
import { PutProductoUseCase } from './put-producto.usecase';

const producto: ProductoModel = {
  id: 'trj-crd',
  nombre: 'Tarjeta',
  descripcion: 'Tarjeta de consumo',
  logo: 'logo.png',
  fechaLiberacion: '2027-02-01',
  fechaRevision: '2028-02-01',
};

const entity: ProductoEntity = {
  id: 'trj-crd',
  name: 'Tarjeta',
  description: 'Tarjeta de consumo',
  logo: 'logo.png',
  date_release: '2027-02-01',
  date_revision: '2028-02-01',
};

/**
 * Recorre la cadena real desde el interactor; solo se simula el adapter.
 */
describe('Productos: interactor, casos de uso y repositorio', () => {
  const adapter = {
    obtenerProductos: jest.fn(() => of([entity])),
    crearProducto: jest.fn(() => of(undefined)),
    actualizarProducto: jest.fn(() => of(undefined)),
    eliminarProducto: jest.fn(() => of(undefined)),
    verificarProducto: jest.fn(() => of(true)),
  };
  let interactor: IProductoInteractor;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: IProductoAdapter, useValue: adapter },
        { provide: IProductoRepository, useClass: ProductoRepository },
        { provide: IProductoInteractor, useClass: ProductoInteractor },
        GetProductosUseCase,
        GetProductoUseCase,
        GetProductoUseCase,
        PostProductoUseCase,
        PutProductoUseCase,
        DeleteProductoUseCase,
        GetVerificacionProductoUseCase,
      ],
    });
    interactor = TestBed.inject(IProductoInteractor);
  });

  it('obtiene los productos como modelos', async () => {
    await expect(firstValueFrom(interactor.obtenerProductos())).resolves.toEqual([producto]);
  });

  it('lista primero los productos más recientes', async () => {
    adapter.obtenerProductos.mockReturnValueOnce(of([entity, { ...entity, id: 'nuevo' }]));

    const lista = await firstValueFrom(interactor.obtenerProductos());

    expect(lista.map(({ id }) => id)).toEqual(['nuevo', 'trj-crd']);
  });

  it('obtiene un producto por su identificador', async () => {
    await expect(firstValueFrom(interactor.obtenerProducto('trj-crd'))).resolves.toEqual(producto);
  });

  it('entrega un error si el producto no existe', async () => {
    await expect(firstValueFrom(interactor.obtenerProducto('otro'))).rejects.toMatchObject({
      status: 404,
      claveMensaje: 'errores.noEncontrado',
    });
  });

  it('crea un producto', async () => {
    await firstValueFrom(interactor.crearProducto(producto));

    expect(adapter.crearProducto).toHaveBeenCalledWith({ body: entity });
  });

  it('actualiza un producto', async () => {
    await firstValueFrom(interactor.actualizarProducto(producto));

    expect(adapter.actualizarProducto).toHaveBeenCalledWith({ body: entity });
  });

  it('elimina un producto', async () => {
    await firstValueFrom(interactor.eliminarProducto('trj-crd'));

    expect(adapter.eliminarProducto).toHaveBeenCalledWith('trj-crd');
  });

  it('verifica si un id existe', async () => {
    await expect(firstValueFrom(interactor.verificarProducto('trj-crd'))).resolves.toBe(true);
  });

  it.each([
    PostProductoUseCase,
    PutProductoUseCase,
    DeleteProductoUseCase,
    GetVerificacionProductoUseCase,
  ])('%p entrega un error en el Observable si falta el parámetro', async (useCase) => {
    const resultado = firstValueFrom<unknown>(
      TestBed.inject<{ execute(): never }>(useCase as never).execute(),
    );

    await expect(resultado).rejects.toMatchObject({
      status: 400,
      claveMensaje: 'errores.parametroRequerido',
    });
  });
});
