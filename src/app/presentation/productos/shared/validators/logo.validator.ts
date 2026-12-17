import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Ruta de un icono incluido en la aplicación.
 */
const ICONO_INCLUIDO = /^assets\/imagenes\/productos\/[a-z0-9-]+\.svg$/;

/**
 * Extensiones de imagen aceptadas en una dirección externa.
 */
const EXTENSION_IMAGEN = /\.(png|jpe?g|webp|svg)$/i;

/**
 * Acepta un icono incluido o una imagen en una dirección `https`, igual que la API.
 *
 * @remarks
 * Un campo vacío lo resuelve la validación de obligatorio. La extensión se busca en la ruta,
 * sin tener en cuenta los parámetros de la dirección.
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
