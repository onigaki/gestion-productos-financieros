import { AbstractControl, ValidationErrors } from '@angular/forms';

import { FORMATO_LOGO } from '@domain';

/**
 * Ruta de un icono incluido en la aplicación.
 */
const ICONO_INCLUIDO = new RegExp(
  `^${FORMATO_LOGO.carpetaIconos.replaceAll('/', '\\/')}[a-z0-9-]+\\.svg$`,
);

/**
 * Extensiones de imagen aceptadas en una dirección externa.
 */
const EXTENSION_IMAGEN = new RegExp(`\\.(${FORMATO_LOGO.extensiones.join('|')})$`, 'i');

/**
 * Acepta un icono incluido o una imagen en una dirección `https`, igual que la API. La
 * extensión se busca en la ruta, sin los parámetros; el campo vacío lo resuelve otra validación.
 *
 * @param control - Campo del logo.
 * @returns El error `logoInvalido` o `logoNoImagen`, o `null` si es válido.
 */
export const logoValido = ({ value }: AbstractControl<string>): ValidationErrors | null => {
  if (!value || ICONO_INCLUIDO.test(value)) return null;

  let direccion: URL;
  try {
    direccion = new URL(value);
  } catch {
    return { logoInvalido: true };
  }

  if (direccion.protocol !== 'https:') return { logoInvalido: true };

  return EXTENSION_IMAGEN.test(direccion.pathname) ? null : { logoNoImagen: true };
};
