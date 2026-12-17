/**
 * Almacén de productos en memoria; los datos se pierden al reiniciar.
 *
 * @remarks
 * Todos sus métodos son asíncronos para cumplir el mismo contrato que un almacén en base de datos.
 *
 * @packageDocumentation
 */

/**
 * Crea un almacén con los productos iniciales.
 *
 * @param crearIniciales - Función que devuelve los productos de partida.
 * @returns El almacén.
 */
export const crearAlmacenMemoria = (crearIniciales) => {
  let productos = new Map();

  const almacen = {
    /** Devuelve todos los productos, del más antiguo al más reciente. */
    async listar() {
      return [...productos.values()];
    },
    /** Devuelve un producto, o `null` si no existe. */
    async obtener(id) {
      return productos.get(id) ?? null;
    },
    /** Indica si existe un producto con ese identificador. */
    async existe(id) {
      return productos.has(id);
    },
    /** Cantidad de productos guardados. */
    async contar() {
      return productos.size;
    },
    /** Crea o reemplaza un producto. */
    async guardar(producto) {
      productos.set(producto.id, producto);
    },
    /** Elimina un producto; devuelve `false` si no existía. */
    async eliminar(id) {
      return productos.delete(id);
    },
    /** Vuelve a los productos iniciales. */
    async restaurar() {
      productos = new Map(crearIniciales().map((producto) => [producto.id, producto]));
    },
  };

  productos = new Map(crearIniciales().map((producto) => [producto.id, producto]));
  return almacen;
};
