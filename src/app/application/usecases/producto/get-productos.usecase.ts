import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { IProductoRepository } from '@application/repositories/contracts';
import { ProductoModel, Usecase } from '@domain';

/**
 * Listar los productos.
 */
@Injectable()
export class GetProductosUseCase implements Usecase<void, Observable<ProductoModel[]>> {
  private readonly iProductoRepository = inject(IProductoRepository);

  /**
   * Ejecuta el caso de uso.
   *
   * @returns La lista de productos.
   */
  public execute(): Observable<ProductoModel[]> {
    return this.iProductoRepository.obtenerProductos();
  }
}
