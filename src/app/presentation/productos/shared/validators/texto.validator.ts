import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Exige un texto con algo más que espacios.
 *
 * @param control - Campo por validar.
 * @returns El error `required`, o `null` si es válido.
 */
export const textoRequerido = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value.trim() ? null : { required: true };
