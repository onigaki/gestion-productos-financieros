import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { IProductoRepository } from '@application/repositories/contracts';
import { Param, ProductoRequest, Usecase } from '@domain';

import { parametroRequerido } from '../comun/parametro-requerido';

/**
 * Crear un producto.
 */
@Injectable()
export class PostProductoUseCase implements Usecase<Param<ProductoRequest>, Observable<void>> {
  private readonly iProductoRepository = inject(IProductoRepository);

  /**
   * Ejecuta el caso de uso.
   *
   * @param param - Datos del producto nuevo.
   * @returns Se completa al crearlo, o entrega error si falta el dato.
   */
  public execute(param?: Param<ProductoRequest>): Observable<void> {
    if (!param?.payload) {
      return parametroRequerido();
    }

    return this.iProductoRepository.crearProducto(param.payload);
  }
}
