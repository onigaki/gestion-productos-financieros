import REGLAS from './reglas-producto.json';

/**
 * Longitud mínima y máxima de los campos de un producto.
 *
 * @remarks
 * Se leen de `reglas-producto.json`, el mismo archivo que usa la API para validar.
 */
export const LIMITES = REGLAS.limites;

/**
 * Formatos aceptados para el logo: la carpeta de los iconos incluidos y las extensiones de
 * imagen de una dirección externa.
 */
export const FORMATO_LOGO = REGLAS.logo;
