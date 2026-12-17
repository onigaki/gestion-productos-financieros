import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { parametroRequerido } from '@application/common';
import { IProductoRepository } from '@application/repositories/contracts';
import {
  CodigoEstado,
  ExcepcionClienteError,
  MENSAJES_ERROR,
  Param,
  ProductoModel,
  Usecase,
} from '@domain';

/**
 * Obtener un producto por su identificador.
 *
 * @remarks
 * La API no tiene un servicio para consultar uno solo, así que se busca en el listado.
 */
@Injectable()
export class GetProductoUseCase implements Usecase<Param<string>, Observable<ProductoModel>> {
  private readonly iProductoRepository = inject(IProductoRepository);

  /**
   * Ejecuta el caso de uso.
   *
   * @param param - Identificador del producto.
   * @returns El producto, o un error si falta el dato o no existe.
   */
  public execute(param?: Param<string>): Observable<ProductoModel> {
    if (!param?.payload) {
      return parametroRequerido();
    }

    return this.iProductoRepository.obtenerProductos().pipe(
      map((productos) => {
        const producto = productos.find(({ id }) => id === param.payload);

        if (!producto) {
          throw new ExcepcionClienteError(CodigoEstado.NoEncontrado, MENSAJES_ERROR.noEncontrado);
        }
        return producto;
      }),
    );
  }
}
