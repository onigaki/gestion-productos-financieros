import { AbstractControl, ValidationErrors } from '@angular/forms';

import { aFechaTexto } from '../utils/fechas.util';

/**
 * Exige una fecha igual o posterior a hoy.
 *
 * @remarks
 * Al editar se conserva la fecha guardada aunque ya haya pasado; solo una fecha nueva debe ser
 * igual o posterior a hoy.
 *
 * @param fechaPermitida - Devuelve la fecha guardada del producto, o `null` si es nuevo.
 * @returns El validador, que da el error `fechaPasada` o `null` si es válido.
 */
export const fechaDesdeHoy =
  (fechaPermitida: () => string | null = () => null) =>
  ({ value }: AbstractControl<string>): ValidationErrors | null =>
    value && value < aFechaTexto() && value !== fechaPermitida() ? { fechaPasada: true } : null;
