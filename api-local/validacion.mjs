/**
 * Validación de los productos que recibe la API, con las mismas reglas que el formulario.
 *
 * @remarks
 * Solo se aceptan los campos del contrato; cualquier otro se descarta. La comprobación de la
 * fecha admite un día de margen porque el navegador usa su zona horaria y el servidor, UTC.
 *
 * @packageDocumentation
 */

import REGLAS from '../src/app/domain/const/validaciones/reglas-producto.json' with { type: 'json' };

/**
 * Límites de longitud de los textos, con los nombres de campo del contrato.
 *
 * @remarks
 * Salen de `reglas-producto.json`, el mismo archivo que usa el formulario.
 */
export const LIMITES = {
  id: REGLAS.limites.id,
  name: REGLAS.limites.nombre,
  description: REGLAS.limites.descripcion,
  logo: REGLAS.limites.logo,
};

/**
 * Ruta de un icono incluido en la aplicación.
 */
const CARPETA_ICONOS = new RegExp(
  `^${REGLAS.logo.carpetaIconos.replaceAll('/', '\\/')}[a-z0-9-]+\\.svg$`,
);

/**
 * Extensiones de imagen aceptadas en una dirección externa.
 */
const EXTENSION_IMAGEN = new RegExp(`\\.(${REGLAS.logo.extensiones.join('|')})$`, 'i');
/**
 * Fecha con el formato `AAAA-MM-DD`.
 */
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
/**
 * Identificador sin espacios ni caracteres de control.
 */
const FORMATO_ID = /^[^\s\p{C}]+$/u;
const UN_DIA = 24 * 60 * 60 * 1000;

/**
 * Convierte un texto `AAAA-MM-DD` en fecha UTC, si es una fecha real.
 *
 * @param texto - Fecha en texto.
 * @returns La fecha, o `null` si no es válida.
 */
const leerFecha = (texto) => {
  if (typeof texto !== 'string' || !FORMATO_FECHA.test(texto)) return null;

  const fecha = new Date(`${texto}T00:00:00Z`);
  return fecha.toISOString().slice(0, 10) === texto ? fecha : null;
};

/**
 * Fecha un año posterior; el 29 de febrero pasa al 28.
 *
 * @param texto - Fecha `AAAA-MM-DD`.
 * @returns La fecha calculada en el mismo formato.
 */
export const sumarUnAnio = (texto) => {
  const [anio, mes, dia] = texto.split('-').map(Number);
  const siguiente = new Date(Date.UTC(anio + 1, mes - 1, dia));
  if (siguiente.getUTCMonth() !== mes - 1) siguiente.setUTCDate(0);

  return siguiente.toISOString().slice(0, 10);
};

/**
 * Indica si un logo es uno de los iconos incluidos o una imagen en una dirección `https`.
 *
 * @param logo - Valor recibido.
 * @returns `true` si se acepta.
 */
export const esLogoValido = (logo) => {
  if (typeof logo !== 'string' || !logo || logo.length > LIMITES.logo.maximo) return false;
  if (CARPETA_ICONOS.test(logo)) return true;

  try {
    const { protocol, pathname } = new URL(logo);
    return protocol === 'https:' && EXTENSION_IMAGEN.test(pathname);
  } catch {
    return false;
  }
};

/**
 * Valida un texto obligatorio con su longitud.
 *
 * @param valor - Valor recibido.
 * @param limites - Longitudes mínima y máxima.
 * @returns El mensaje de error, o `null` si es válido.
 */
const validarTexto = (valor, { minimo, maximo }) => {
  if (typeof valor !== 'string' || !valor.trim()) return 'es requerido';
  if (valor.length < minimo) return `debe tener al menos ${minimo} caracteres`;
  if (valor.length > maximo) return `debe tener como máximo ${maximo} caracteres`;
  return null;
};

/**
 * Valida un producto recibido y lo limita a los campos del contrato.
 *
 * @param cuerpo - Objeto recibido en la petición.
 * @param hoy - Fecha de referencia para la liberación.
 * @param fechaGuardada - Liberación actual del producto que se edita; se acepta aunque ya haya
 * pasado.
 * @returns El producto limpio, o los errores por campo.
 */
export const validarProducto = (cuerpo, hoy = new Date(), fechaGuardada = null) => {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    return { errores: { body: 'debe ser un objeto' } };
  }

  const { id, name, description, logo, date_release, date_revision } = cuerpo;
  const errores = {};

  const errorId = validarTexto(id, LIMITES.id);
  if (errorId) errores.id = errorId;
  else if (!FORMATO_ID.test(id)) errores.id = 'no debe tener espacios';

  const errorNombre = validarTexto(name, LIMITES.name);
  if (errorNombre) errores.name = errorNombre;

  const errorDescripcion = validarTexto(description, LIMITES.description);
  if (errorDescripcion) errores.description = errorDescripcion;

  if (!esLogoValido(logo))
    errores.logo = 'debe ser un icono incluido o una imagen https (png, jpg, jpeg, webp o svg)';

  const liberacion = leerFecha(date_release);
  const minima = new Date(
    Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate()) - UN_DIA,
  );
  if (!liberacion) errores.date_release = 'debe ser una fecha AAAA-MM-DD';
  else if (liberacion < minima && date_release !== fechaGuardada)
    errores.date_release = 'debe ser igual o posterior a hoy';

  if (!leerFecha(date_revision)) errores.date_revision = 'debe ser una fecha AAAA-MM-DD';
  else if (liberacion && date_revision !== sumarUnAnio(date_release)) {
    errores.date_revision = 'debe ser un año posterior a la liberación';
  }

  return Object.keys(errores).length
    ? { errores }
    : { producto: { id, name, description, logo, date_release, date_revision } };
};
