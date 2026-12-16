import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { IProductoRepository } from '@application/repositories/contracts';
import { Param, Usecase } from '@domain';

import { parametroRequerido } from '../comun/parametro-requerido';

/**
 * Verificar si un identificador existe.
 */
@Injectable()
export class GetVerificacionProductoUseCase implements Usecase<Param<string>, Observable<boolean>> {
  private readonly iProductoRepository = inject(IProductoRepository);

  /**
   * Ejecuta el caso de uso.
   *
   * @param param - Identificador por verificar.
   * @returns `true` si ya existe, o entrega error si falta el dato.
   */
  public execute(param?: Param<string>): Observable<boolean> {
    if (!param?.payload) {
      return parametroRequerido();
    }

    return this.iProductoRepository.verificarProducto(param.payload);
  }
}
