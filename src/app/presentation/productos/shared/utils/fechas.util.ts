/**
 * Convierte una fecha local al formato `YYYY-MM-DD`.
 *
 * @param fecha - Fecha por convertir; por defecto, hoy.
 * @returns La fecha sin hora.
 */
export const aFechaTexto = (fecha = new Date()): string => {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${fecha.getFullYear()}-${mes}-${dia}`;
};

/**
 * Suma un año a una fecha; el 29 de febrero pasa al 28.
 *
 * @param fecha - Fecha con formato `YYYY-MM-DD`.
 * @returns La fecha un año después, o texto vacío si no hay fecha.
 */
export const sumarUnAnio = (fecha: string): string => {
  if (!fecha) return '';

  const [anio, mes, dia] = fecha.split('-').map(Number);
  const siguiente = new Date(anio + 1, mes - 1, dia);
  if (siguiente.getMonth() !== mes - 1) siguiente.setDate(0);

  return aFechaTexto(siguiente);
};
