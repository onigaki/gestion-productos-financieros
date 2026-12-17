import { ProductoModel } from '@domain';

/**
 * Quita tildes y mayúsculas para comparar textos.
 *
 * @param texto - Texto original.
 * @returns El texto normalizado.
 */
const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/**
 * Filtra los productos cuyo nombre o descripción contienen el texto buscado.
 *
 * @param productos - Productos disponibles.
 * @param busqueda - Texto escrito por el usuario.
 * @returns Los productos que coinciden; todos si no hay texto.
 */
export const filtrarProductos = (productos: ProductoModel[], busqueda: string): ProductoModel[] => {
  const termino = normalizar(busqueda.trim());

  return productos.filter((producto) =>
    normalizar(`${producto.nombre} ${producto.descripcion}`).includes(termino),
  );
};
