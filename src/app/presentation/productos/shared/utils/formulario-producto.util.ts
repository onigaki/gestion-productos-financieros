import { AsyncValidatorFn, FormControl, FormGroup, Validators } from '@angular/forms';

import { LIMITES } from '@domain';

import { fechaDesdeHoy, logoValido, sinEspacios, textoRequerido } from '../validators';

/**
 * Crea un campo de texto obligatorio.
 */
const campo = (...validadores: (typeof Validators)['required'][]) =>
  new FormControl('', { nonNullable: true, validators: [textoRequerido, ...validadores] });

/**
 * Longitud mínima y máxima de un campo.
 */
const longitud = ({ minimo, maximo }: { minimo: number; maximo: number }) => [
  Validators.minLength(minimo),
  Validators.maxLength(maximo),
];

/**
 * Crea el formulario de un producto con sus validaciones.
 *
 * @param validarId - Comprobación de que el identificador no exista.
 * @param fechaGuardada - Devuelve la fecha de liberación del producto que se edita, que se acepta
 * aunque ya haya pasado.
 * @returns El formulario vacío; la fecha de revisión queda deshabilitada.
 */
export const crearFormularioProducto = (
  validarId: AsyncValidatorFn,
  fechaGuardada: () => string | null = () => null,
) => {
  const id = campo(...longitud(LIMITES.id), sinEspacios);
  id.addAsyncValidators(validarId);

  return new FormGroup({
    id,
    nombre: campo(...longitud(LIMITES.nombre)),
    descripcion: campo(...longitud(LIMITES.descripcion)),
    logo: campo(Validators.maxLength(LIMITES.logo.maximo), logoValido),
    fechaLiberacion: campo(fechaDesdeHoy(fechaGuardada)),
    fechaRevision: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
  });
};
