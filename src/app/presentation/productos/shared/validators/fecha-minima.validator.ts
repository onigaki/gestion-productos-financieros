import { AbstractControl, ValidationErrors } from '@angular/forms';

import { aFechaTexto } from '../utils/fechas.util';

/**
 * Exige una fecha igual o posterior a hoy.
 *
 * @param control - Campo con formato `YYYY-MM-DD`.
 * @returns El error `fechaPasada`, o `null` si es válido.
 */
export const fechaDesdeHoy = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value && control.value < aFechaTexto() ? { fechaPasada: true } : null;
