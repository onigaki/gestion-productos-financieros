/**
 * Iconos incluidos en la aplicación que se sugieren como logo de un producto.
 */
export const LOGOS_SUGERIDOS = [
  'tarjeta-credito',
  'tarjeta-debito',
  'cuenta-ahorros',
  'cuenta-corriente',
  'prestamo',
  'inversion',
].map((nombre) => ({
  ruta: `assets/imagenes/productos/${nombre}.svg`,
  clave: `formulario.logos.${nombre}`,
}));
