import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { IProductoRepository } from '@application/repositories/contracts';
import { Param, Usecase } from '@domain';

import { parametroRequerido } from '../comun/parametro-requerido';

/**
 * Eliminar un producto.
 */
@Injectable()
export class DeleteProductoUseCase implements Usecase<Param<string>, Observable<void>> {
  private readonly iProductoRepository = inject(IProductoRepository);

  /**
   * Ejecuta el caso de uso.
   *
   * @param param - Identificador del producto.
   * @returns Se completa al eliminarlo, o entrega error si falta el dato.
   */
  public execute(param?: Param<string>): Observable<void> {
    if (!param?.payload) {
      return parametroRequerido();
    }

    return this.iProductoRepository.eliminarProducto(param.payload);
  }
}
