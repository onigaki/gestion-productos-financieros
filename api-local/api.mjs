/**
 * API de productos con el contrato de la API real, escrita con `Request` y `Response`
 * estándar para que funcione igual en Node y en Cloudflare Workers.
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
 * Formato aceptado para el encabezado `authorId`.
 */
const FORMATO_AUTOR = /^[\w-]{1,40}$/;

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
   * Atiende el alta y la actualización de un producto.
   *
   * @param peticion - Petición recibida.
   * @param esActualizacion - Indica si es una edición.
   * @returns La respuesta de la operación.
   */
  const guardar = async (peticion, esActualizacion) => {
    if (!peticion.headers.get('content-type')?.startsWith('application/json')) {
      return responder(415, 'Content-Type must be application/json');
    }

    const texto = await leerCuerpo(peticion, maximoCuerpo);
    if (texto === null) return responder(413, 'Payload too large');

    let cuerpo;
    try {
      cuerpo = JSON.parse(texto);
    } catch {
      return responder(400, 'Invalid JSON');
    }

    const guardado =
      esActualizacion && typeof cuerpo?.id === 'string' ? await almacen.obtener(cuerpo.id) : null;
    const { producto, errores } = validarProducto(cuerpo, hoy(), guardado?.date_release);
    if (errores) return responder(206, errores);

    if (esActualizacion && !guardado) return responder(401, 'You must be the owner');
    if (!esActualizacion && (await almacen.existe(producto.id))) {
      return responder(400, 'Duplicated id');
    }
    if (!esActualizacion && (await almacen.contar()) >= maximoProductos) {
      return responder(400, 'Product limit reached');
    }

    await almacen.guardar(producto);
    return responder(200, producto);
  };

  /**
   * Atiende las operaciones sobre la lista de productos.
   *
   * @param peticion - Petición recibida.
   * @param url - Dirección de la petición.
   * @param ip - Dirección del cliente.
   * @returns La respuesta de la operación.
   */
  const productos = async (peticion, url, ip) => {
    if (!FORMATO_AUTOR.test(peticion.headers.get('authorid') ?? '')) {
      return responder(400, "Header 'authorId' is missing");
    }

    const esLectura = peticion.method === 'GET';
    const limitado = await limitar(esLectura ? 'lectura' : 'escritura', ip);
    if (limitado) return limitado;

    switch (peticion.method) {
      case 'GET':
        return responder(200, await almacen.listar());
      case 'POST':
        return guardar(peticion, false);
      case 'PUT':
        return guardar(peticion, true);
      case 'DELETE': {
        const id = url.searchParams.get('id') ?? '';
        if (!id || id.length > LIMITES.id.maximo) return responder(400, 'Invalid id');
        return (await almacen.eliminar(id))
          ? responder(200, 'Product successfully removed')
          : responder(404, 'Not product found with that id');
      }
      default:
        return responder(405, 'Method not allowed', { Allow: 'GET, POST, PUT, DELETE' });
    }
  };

  /**
   * Comprueba si un identificador ya existe.
   *
   * @param peticion - Petición recibida.
   * @param url - Dirección de la petición.
   * @param ip - Dirección del cliente.
   * @returns `true` o `false` en JSON.
   */
  const verificar = async (peticion, url, ip) => {
    if (peticion.method !== 'GET') return responder(405, 'Method not allowed', { Allow: 'GET' });

    const limitado = await limitar('lectura', ip);
    if (limitado) return limitado;

    const id = url.searchParams.get('id') ?? '';
    if (!id || id.length > LIMITES.id.maximo) return responder(400, 'Invalid id');
    return responder(200, await almacen.existe(id));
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
   * Rechaza las peticiones ajenas y envía cada una a su operación; cualquier fallo
   * inesperado responde 500 sin detalles.
   */
  return async (peticion, { ip = 'desconocida' } = {}) => {
    try {
      if (esAjena(peticion, origenes)) return responder(403, 'Forbidden');

      const url = new URL(peticion.url);
      if (!url.pathname.startsWith(prefijo)) return responder(404, 'Not found');

      switch (url.pathname.slice(prefijo.length)) {
        case '/products':
          return await productos(peticion, url, ip);
        case '/products/verification':
          return await verificar(peticion, url, ip);
        case '/admin/restaurar':
          return await restaurar(peticion, ip);
        default:
          return responder(404, 'Not found');
      }
    } catch {
      return responder(500, 'Internal error');
    }
  };
};
