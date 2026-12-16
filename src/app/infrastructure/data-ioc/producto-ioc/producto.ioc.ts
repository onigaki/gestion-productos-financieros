import { Provider } from '@angular/core';

import {
  DeleteProductoUseCase,
  GetProductoUseCase,
  GetProductosUseCase,
  GetVerificacionProductoUseCase,
  IProductoAdapter,
  IProductoInteractor,
  IProductoRepository,
  PostProductoUseCase,
  ProductoInteractor,
  ProductoRepository,
  PutProductoUseCase,
} from '@application';

import { ProductoAdapter } from '../../adapters/producto/producto.adapter';

/**
 * Proveedores de productos: asocia cada contrato con su implementación.
 */
export const PRODUCTO_PROVIDERS: Provider[] = [
  { provide: IProductoAdapter, useClass: ProductoAdapter },
  { provide: IProductoRepository, useClass: ProductoRepository },
  { provide: IProductoInteractor, useClass: ProductoInteractor },
  GetProductosUseCase,
  GetProductoUseCase,
  PostProductoUseCase,
  PutProductoUseCase,
  DeleteProductoUseCase,
  GetVerificacionProductoUseCase,
];
