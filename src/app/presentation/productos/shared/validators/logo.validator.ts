import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Ruta de un icono incluido en la aplicación.
 */
const ICONO_INCLUIDO = /^assets\/imagenes\/productos\/[a-z0-9-]+\.svg$/;

/**
 * Acepta un icono incluido o una dirección `https`, igual que la API.
 *
 * @remarks
 * Un campo vacío lo resuelve la validación de obligatorio.
 *
 * @param control - Campo del logo.
 * @returns El error `logoInvalido`, o `null` si es válido.
 */
export const logoValido = ({ value }: AbstractControl<string>): ValidationErrors | null => {
  if (!value || ICONO_INCLUIDO.test(value)) return null;

  try {
    return new URL(value).protocol === 'https:' ? null : { logoInvalido: true };
  } catch {
    return { logoInvalido: true };
  }
};
