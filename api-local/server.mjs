/**
 * API local en memoria con el mismo contrato de la API real. No usa dependencias.
 *
 * @remarks
 * Las rutas, los campos y las respuestas en inglés son parte de ese contrato.
 * Los datos se pierden al reiniciar.
 *
 * @packageDocumentation
 */
import { createServer } from 'node:http';

const PUERTO = 3002;
const CAMPOS_REQUERIDOS = ['id', 'name', 'description', 'logo', 'date_release', 'date_revision'];

const productos = new Map(
  Array.from({ length: 12 }, (_, indice) => {
    const numero = String(indice + 1).padStart(2, '0');
    return [
      `prd-${numero}`,
      {
        id: `prd-${numero}`,
        name: `Producto ${numero}`,
        description: `Descripción del producto ${numero}`,
        logo: 'http://localhost:4200/favicon.ico',
        date_release: `2027-01-${numero}`,
        date_revision: `2028-01-${numero}`,
      },
    ];
  }),
);

/**
 * Envía una respuesta en texto plano o JSON.
 *
 * @param respuesta - Respuesta HTTP.
 * @param estado - Código HTTP.
 * @param cuerpo - Texto u objeto por enviar.
 */
const responder = (respuesta, estado, cuerpo) => {
  const esTexto = typeof cuerpo === 'string';
  respuesta.writeHead(estado, { 'Content-Type': esTexto ? 'text/plain' : 'application/json' });
  respuesta.end(esTexto ? cuerpo : JSON.stringify(cuerpo));
};

/**
 * Lee el cuerpo JSON de una petición.
 *
 * @param peticion - Petición HTTP.
 * @returns El objeto recibido.
 */
const leerCuerpo = async (peticion) => {
  let texto = '';
  for await (const fragmento of peticion) texto += fragmento;
  return JSON.parse(texto);
};

/**
 * Atiende el alta y la actualización de un producto.
 *
 * @param peticion - Petición HTTP.
 * @param respuesta - Respuesta HTTP.
 * @param esActualizacion - `true` para actualizar, `false` para crear.
 */
const guardar = async (peticion, respuesta, esActualizacion) => {
  const producto = await leerCuerpo(peticion);
  const faltantes = CAMPOS_REQUERIDOS.filter((campo) => !producto[campo]);
  if (faltantes.length) {
    const errores = Object.fromEntries(faltantes.map((campo) => [campo, 'no debe ser nulo']));
    return responder(respuesta, 206, errores);
  }
  if (esActualizacion && !productos.has(producto.id)) {
    return responder(respuesta, 401, 'You must be the owner');
  }
  if (!esActualizacion && productos.has(producto.id)) {
    return responder(respuesta, 400, 'Duplicated id');
  }
  productos.set(producto.id, producto);
  return responder(respuesta, 200, producto);
};

createServer(async (peticion, respuesta) => {
  try {
    const { pathname, searchParams } = new URL(peticion.url, `http://localhost:${PUERTO}`);
    const id = searchParams.get('id');

    if (pathname === '/bp/products/verification') {
      return responder(respuesta, 200, productos.has(id));
    }
    if (pathname !== '/bp/products') return responder(respuesta, 404, 'Not found');
    if (!peticion.headers.authorid) {
      return responder(respuesta, 400, "Header 'authorId' is missing");
    }

    switch (peticion.method) {
      case 'GET':
        return responder(respuesta, 200, [...productos.values()]);
      case 'POST':
        return await guardar(peticion, respuesta, false);
      case 'PUT':
        return await guardar(peticion, respuesta, true);
      case 'DELETE':
        return productos.delete(id)
          ? responder(respuesta, 200, 'Product successfully removed')
          : responder(respuesta, 404, 'Not product found with that id');
      default:
        return responder(respuesta, 405, 'Method not allowed');
    }
  } catch {
    return responder(respuesta, 400, 'Invalid request');
  }
}).listen(PUERTO, () => console.log(`API simulada en http://localhost:${PUERTO}/bp/products`));
