import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { IProductoRepository } from '@application/repositories/contracts';
import { ProductoModel, Usecase } from '@domain';

/**
 * Listar los productos, del más reciente al más antiguo.
 *
 * @remarks
 * La API no informa la fecha de creación; se asume que responde en orden de creación.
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
    return this.iProductoRepository
      .obtenerProductos()
      .pipe(map((productos) => [...productos].reverse()));
  }
}
