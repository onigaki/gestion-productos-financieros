import { AbstractControl } from '@angular/forms';

/**
 * Mensaje de error de un campo, listo para traducir.
 */
export interface MensajeError {
  /**
   * Clave de traducción.
   */
  clave: string;
  /**
   * Valores que completan el texto.
   */
  parametros?: object;
}

/**
 * Clave de traducción de cada error de validación.
 */
const CLAVES: Readonly<Record<string, string>> = {
  required: 'validaciones.requerido',
  minlength: 'validaciones.minimo',
  maxlength: 'validaciones.maximo',
  fechaPasada: 'validaciones.fechaPasada',
  idExistente: 'validaciones.idNoValido',
  sinEspacios: 'validaciones.idNoValido',
  logoInvalido: 'validaciones.logoInvalido',
  logoNoImagen: 'validaciones.logoNoImagen',
  verificacionFallida: 'validaciones.verificacionFallida',
};

/**
 * Obtiene el mensaje que debe verse bajo un campo.
 *
 * @param control - Campo del formulario.
 * @returns El primer error, o `null` si es válido o aún no se ha usado.
 */
export const mensajeDeError = (control: AbstractControl): MensajeError | null => {
  if (!control.errors || !(control.touched || control.dirty)) return null;

  const [error, parametros] = Object.entries(control.errors)[0];

  return { clave: CLAVES[error], parametros };
};
