import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { IProductoRepository } from '@application/repositories/contracts';
import { Param, ProductoRequest, Usecase } from '@domain';

import { parametroRequerido } from '../comun/parametro-requerido';

/**
 * Actualizar un producto.
 */
@Injectable()
export class PutProductoUseCase implements Usecase<Param<ProductoRequest>, Observable<void>> {
  private readonly iProductoRepository = inject(IProductoRepository);

  /**
   * Ejecuta el caso de uso.
   *
   * @param param - Datos del producto.
   * @returns Se completa al actualizarlo, o entrega error si falta el dato.
   */
  public execute(param?: Param<ProductoRequest>): Observable<void> {
    if (!param?.payload) {
      return parametroRequerido();
    }

    return this.iProductoRepository.actualizarProducto(param.payload);
  }
}
