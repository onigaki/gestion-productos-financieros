import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';
import {
  DeleteProductoUseCase,
  GetProductoUseCase,
  GetProductosUseCase,
  GetVerificacionProductoUseCase,
  PostProductoUseCase,
  PutProductoUseCase,
} from '@application/usecases';
import { Param, ProductoModel, ProductoRequest } from '@domain';

/**
 * Única puerta de la presentación hacia los casos de uso de productos.
 */
@Injectable()
export class ProductoInteractor implements IProductoInteractor {
  private readonly getProductosUseCase = inject(GetProductosUseCase);
  private readonly getProductoUseCase = inject(GetProductoUseCase);
  private readonly postProductoUseCase = inject(PostProductoUseCase);
  private readonly putProductoUseCase = inject(PutProductoUseCase);
  private readonly deleteProductoUseCase = inject(DeleteProductoUseCase);
  private readonly getVerificacionProductoUseCase = inject(GetVerificacionProductoUseCase);

  /**
   * {@inheritDoc IProductoInteractor.obtenerProductos}
   */
  public obtenerProductos(): Observable<ProductoModel[]> {
    return this.getProductosUseCase.execute();
  }

  /**
   * {@inheritDoc IProductoInteractor.obtenerProducto}
   */
  public obtenerProducto(id: string): Observable<ProductoModel> {
    return this.getProductoUseCase.execute(new Param(id));
  }

  /**
   * {@inheritDoc IProductoInteractor.crearProducto}
   */
  public crearProducto(parametros: ProductoRequest): Observable<void> {
    return this.postProductoUseCase.execute(new Param(parametros));
  }

  /**
   * {@inheritDoc IProductoInteractor.actualizarProducto}
   */
  public actualizarProducto(parametros: ProductoRequest): Observable<void> {
    return this.putProductoUseCase.execute(new Param(parametros));
  }

  /**
   * {@inheritDoc IProductoInteractor.eliminarProducto}
   */
  public eliminarProducto(id: string): Observable<void> {
    return this.deleteProductoUseCase.execute(new Param(id));
  }

  /**
   * {@inheritDoc IProductoInteractor.verificarProducto}
   */
  public verificarProducto(id: string): Observable<boolean> {
    return this.getVerificacionProductoUseCase.execute(new Param(id));
  }
}
