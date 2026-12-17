/**
 * Límite de peticiones por cliente en memoria, con ventanas fijas de tiempo.
 *
 * @remarks
 * Suficiente para un solo proceso. En la nube se reemplaza por el limitador de la plataforma,
 * que cumple el mismo contrato: `permitir(clave)` devuelve si la petición puede seguir.
 *
 * @packageDocumentation
 */

/**
 * Crea un limitador.
 *
 * @param opciones - Peticiones permitidas por ventana y duración de la ventana en milisegundos.
 * @returns El limitador.
 */
export const crearLimitador = ({ maximo, ventana, ahora = () => Date.now() }) => {
  const contadores = new Map();

  return {
    /**
     * Registra una petición y comprueba si está dentro del límite.
     *
     * @param clave - Cliente y tipo de operación.
     * @returns `true` si se permite.
     */
    async permitir(clave) {
      const momento = ahora();
      const actual = contadores.get(clave);

      if (!actual || momento - actual.inicio >= ventana) {
        // Limpia las ventanas vencidas para que el mapa no crezca sin control.
        for (const [otra, { inicio }] of contadores) {
          if (momento - inicio >= ventana) contadores.delete(otra);
        }
        contadores.set(clave, { inicio: momento, total: 1 });
        return true;
      }

      actual.total += 1;
      return actual.total <= maximo;
    },
  };
};
