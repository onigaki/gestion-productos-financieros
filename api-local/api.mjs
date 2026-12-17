/**
 * API de productos con el contrato del backend oficial del reto (repo-interview), escrita con
 * `Request` y `Response` estándar para que funcione igual en Node y en Cloudflare Workers.
 *
 * @remarks
 * La protección está en el servidor: validación, límite de peticiones, tope de productos y
 * rechazo de otros sitios. La contraseña solo protege la administración.
 *
 * @packageDocumentation
 */
import { LIMITES, validarProducto } from './validacion.mjs';

/**
 * Cabeceras que acompañan todas las respuestas.
 */
const CABECERAS_SEGURIDAD = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};

/**
 * Mensajes del backend oficial del reto (repo-interview).
 */
const MENSAJES = {
  creado: 'Product added successfully',
  actualizado: 'Product updated successfully',
  eliminado: 'Product removed successfully',
  duplicado: 'Duplicate identifier found in the database',
  noEncontrado: 'Not product found with that identifier',
  cuerpoInvalido: "Invalid body, check 'errors' property for more info.",
};

/**
 * Crea una respuesta en texto o JSON con las cabeceras de seguridad.
 *
 * @param estado - Código HTTP.
 * @param cuerpo - Texto u objeto por enviar.
 * @param extras - Cabeceras adicionales.
 * @returns La respuesta.
 */
const responder = (estado, cuerpo, extras = {}) => {
  const esTexto = typeof cuerpo === 'string';

  return new Response(esTexto ? cuerpo : JSON.stringify(cuerpo), {
    status: estado,
    headers: {
      ...CABECERAS_SEGURIDAD,
      'Content-Type': esTexto ? 'text/plain; charset=utf-8' : 'application/json',
      ...extras,
    },
  });
};

/**
 * Crea una respuesta de error con el formato `{ name, message }` del backend oficial.
 *
 * @param estado - Código HTTP: 400 o 404.
 * @param mensaje - Descripción del error.
 * @param extras - Datos adicionales, como los errores de cada campo.
 * @returns La respuesta.
 */
const fallar = (estado, mensaje, extras = {}) =>
  responder(estado, {
    name: estado === 404 ? 'NotFoundError' : 'BadRequestError',
    message: mensaje,
    ...extras,
  });

/**
 * Lee el cuerpo como texto sin pasar del tamaño máximo.
 *
 * @param peticion - Petición recibida.
 * @param maximo - Bytes permitidos.
 * @returns El texto, o `null` si es demasiado grande.
 */
const leerCuerpo = async (peticion, maximo) => {
  if (Number(peticion.headers.get('content-length') ?? 0) > maximo) return null;
  if (!peticion.body) return '';

  const lector = peticion.body.getReader();
  const partes = [];
  let total = 0;

  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.byteLength;
    if (total > maximo) {
      await lector.cancel();
      return null;
    }
    partes.push(value);
  }

  const bytes = new Uint8Array(total);
  partes.reduce((posicion, parte) => (bytes.set(parte, posicion), posicion + parte.byteLength), 0);
  return new TextDecoder().decode(bytes);
};

/**
 * Compara dos textos en tiempo constante, para no revelar la contraseña por el tiempo de respuesta.
 *
 * @param recibido - Texto recibido.
 * @param esperado - Texto esperado.
 * @returns `true` si son iguales.
 */
const sonIguales = async (recibido, esperado) => {
  const resumir = async (texto) =>
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)));
  const [a, b] = await Promise.all([resumir(recibido), resumir(esperado)]);

  return a.reduce((diferencia, byte, indice) => diferencia | (byte ^ b[indice]), 0) === 0;
};

/**
 * Indica si la petición viene de otro sitio o es una visita directa desde la barra del navegador.
 *
 * @param peticion - Petición recibida.
 * @param origenes - Orígenes permitidos.
 * @returns `true` si se debe rechazar.
 */
const esAjena = (peticion, origenes) => {
  const origen = peticion.headers.get('origin');
  if (origen && !origenes.includes(origen)) return true;
  if (peticion.headers.get('sec-fetch-site') === 'cross-site') return true;
  return peticion.headers.get('sec-fetch-mode') === 'navigate';
};

/**
 * Extrae el identificador del final de la ruta.
 *
 * @param resto - Parte de la ruta que sigue al recurso.
 * @returns El identificador, o `null` si no es válido.
 */
const leerId = (resto) => {
  try {
    const id = decodeURIComponent(resto);
    return id && id.length <= LIMITES.id.maximo && !id.includes('/') ? id : null;
  } catch {
    return null;
  }
};

/**
 * Crea la función que atiende las peticiones de la API.
 *
 * @param opciones - Almacén, limitadores, contraseña de administración y límites.
 * @returns Función que recibe una petición y la IP del cliente, y devuelve la respuesta.
 */
export const crearApi = ({
  almacen,
  limitadores,
  claveAdmin = '',
  origenes = [],
  prefijo = '/bp',
  maximoProductos = 300,
  maximoCuerpo = 4096,
  hoy = () => new Date(),
}) => {
  /**
   * Comprueba el límite de peticiones de una operación.
   *
   * @param tipo - Operación: `lectura`, `escritura` o `admin`.
   * @param ip - Dirección del cliente.
   * @returns La respuesta 429, o `null` si puede seguir.
   */
  const limitar = async (tipo, ip) =>
    (await limitadores[tipo].permitir(`${tipo}:${ip}`))
      ? null
      : responder(429, 'Too many requests', { 'Retry-After': '60' });

  /**
   * Lee y valida el producto del cuerpo de la petición.
   *
   * @param peticion - Petición recibida.
   * @param idRuta - Identificador de la ruta al editar; reemplaza al del cuerpo.
   * @returns El producto válido, o la respuesta de error.
   */
  const leerProducto = async (peticion, idRuta) => {
    if (!peticion.headers.get('content-type')?.startsWith('application/json')) {
      return { error: responder(415, 'Content-Type must be application/json') };
    }

    const texto = await leerCuerpo(peticion, maximoCuerpo);
    if (texto === null) return { error: responder(413, 'Payload too large') };

    let cuerpo;
    try {
      cuerpo = JSON.parse(texto);
    } catch {
      return { error: fallar(400, MENSAJES.cuerpoInvalido) };
    }

    const guardado = idRuta ? await almacen.obtener(idRuta) : null;
    if (idRuta && !guardado) return { error: fallar(404, MENSAJES.noEncontrado) };

    const datos =
      idRuta && cuerpo && typeof cuerpo === 'object' ? { ...cuerpo, id: idRuta } : cuerpo;
    const { producto, errores } = validarProducto(datos, hoy(), guardado?.date_release);
    if (errores) {
      const detalle = Object.entries(errores).map(([property, message]) => ({ property, message }));
      return { error: fallar(400, MENSAJES.cuerpoInvalido, { errors: detalle }) };
    }
    return { producto };
  };

  /**
   * Atiende `/products`: listado y alta.
   *
   * @param peticion - Petición recibida.
   * @returns La respuesta de la operación.
   */
  const coleccion = async (peticion) => {
    switch (peticion.method) {
      case 'GET':
        return responder(200, { data: await almacen.listar() });
      case 'POST': {
        const { producto, error } = await leerProducto(peticion);
        if (error) return error;
        if (await almacen.existe(producto.id)) return fallar(400, MENSAJES.duplicado);
        if ((await almacen.contar()) >= maximoProductos) {
          return fallar(400, 'Product limit reached');
        }
        await almacen.guardar(producto);
        return responder(200, { message: MENSAJES.creado, data: producto });
      }
      default:
        return responder(405, 'Method not allowed', { Allow: 'GET, POST' });
    }
  };

  /**
   * Atiende `/products/:id`: consulta, edición y eliminación.
   *
   * @param peticion - Petición recibida.
   * @param id - Identificador de la ruta.
   * @returns La respuesta de la operación.
   */
  const elemento = async (peticion, id) => {
    switch (peticion.method) {
      case 'GET': {
        const producto = id && (await almacen.obtener(id));
        return producto ? responder(200, producto) : fallar(404, MENSAJES.noEncontrado);
      }
      case 'PUT': {
        if (!id) return fallar(404, MENSAJES.noEncontrado);
        const { producto, error } = await leerProducto(peticion, id);
        if (error) return error;
        await almacen.guardar(producto);
        return responder(200, { message: MENSAJES.actualizado, data: producto });
      }
      case 'DELETE':
        return id && (await almacen.eliminar(id))
          ? responder(200, { message: MENSAJES.eliminado })
          : fallar(404, MENSAJES.noEncontrado);
      default:
        return responder(405, 'Method not allowed', { Allow: 'GET, PUT, DELETE' });
    }
  };

  /**
   * Restaura los productos iniciales; requiere la contraseña de administración.
   *
   * @param peticion - Petición recibida.
   * @param ip - Dirección del cliente.
   * @returns La cantidad de productos restaurados.
   */
  const restaurar = async (peticion, ip) => {
    if (!claveAdmin) return responder(404, 'Not found');
    if (peticion.method !== 'POST') return responder(405, 'Method not allowed', { Allow: 'POST' });

    const limitado = await limitar('admin', ip);
    if (limitado) return limitado;

    const [tipo, clave = ''] = (peticion.headers.get('authorization') ?? '').split(' ');
    if (tipo !== 'Bearer' || !(await sonIguales(clave, claveAdmin))) {
      return responder(401, 'Unauthorized', { 'WWW-Authenticate': 'Bearer' });
    }

    await almacen.restaurar();
    return responder(200, { restaurados: await almacen.contar() });
  };

  /**
   * Rechaza las peticiones ajenas, aplica el límite de cada operación y envía cada petición
   * a su ruta; cualquier fallo inesperado responde 500 sin detalles.
   */
  return async (peticion, { ip = 'desconocida' } = {}) => {
    try {
      if (esAjena(peticion, origenes)) return responder(403, 'Forbidden');

      const url = new URL(peticion.url);
      if (!url.pathname.startsWith(prefijo)) return responder(404, 'Not found');

      const ruta = url.pathname.slice(prefijo.length);
      if (ruta === '/admin/restaurar') return await restaurar(peticion, ip);
      if (ruta !== '/products' && !ruta.startsWith('/products/')) {
        return responder(404, 'Not found');
      }

      const limitado = await limitar(peticion.method === 'GET' ? 'lectura' : 'escritura', ip);
      if (limitado) return limitado;

      if (ruta === '/products') return await coleccion(peticion);
      if (ruta.startsWith('/products/verification/')) {
        if (peticion.method !== 'GET') {
          return responder(405, 'Method not allowed', { Allow: 'GET' });
        }
        const id = leerId(ruta.slice('/products/verification/'.length));
        return responder(200, id ? await almacen.existe(id) : false);
      }
      return await elemento(peticion, leerId(ruta.slice('/products/'.length)));
    } catch {
      return responder(500, 'Internal error');
    }
  };
};
