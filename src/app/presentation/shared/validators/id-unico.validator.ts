import { AbstractControl, AsyncValidatorFn } from '@angular/forms';
import { catchError, map, of, switchMap, timer } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';

/**
 * Comprueba con la API que el identificador no exista.
 *
 * @remarks
 * Espera a que el usuario deje de escribir antes de consultar.
 *
 * @param interactor - Acceso a los productos.
 * @param espera - Milisegundos de espera antes de consultar.
 * @returns El validador asíncrono.
 */
export const idUnico =
  (interactor: IProductoInteractor, espera = 300): AsyncValidatorFn =>
  (control: AbstractControl<string>) =>
    timer(espera).pipe(
      switchMap(() => interactor.verificarProducto(control.value)),
      map((existe) => (existe ? { idExistente: true } : null)),
      catchError(() => of({ verificacionFallida: true })),
    );
