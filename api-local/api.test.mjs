/**
 * Pruebas de la API local con el ejecutor de pruebas de Node.
 *
 * @packageDocumentation
 */
import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';

import { crearAlmacenMemoria } from './almacen-memoria.mjs';
import { crearApi } from './api.mjs';
import { crearCatalogo } from './catalogo.mjs';
import { crearLimitador } from './limitador.mjs';
import { esLogoValido, sumarUnAnio, validarProducto } from './validacion.mjs';

const HOY = new Date('2027-01-10T12:00:00Z');
const ORIGEN = 'http://localhost:4200';
const valido = {
  id: 'nuevo-1',
  name: 'Producto nuevo',
  description: 'Descripción de prueba',
  logo: 'assets/imagenes/productos/inversion.svg',
  date_release: '2027-01-10',
  date_revision: '2028-01-10',
};

/**
 * Crea una API de prueba con límites holgados, salvo los que se indiquen.
 */
const montar = ({ claveAdmin = '', maximoProductos, escritura = 100 } = {}) => {
  const almacen = crearAlmacenMemoria(crearCatalogo);
  const atender = crearApi({
    almacen,
    claveAdmin,
    maximoProductos,
    origenes: [ORIGEN],
    hoy: () => HOY,
    limitadores: {
      lectura: crearLimitador({ maximo: 100, ventana: 60_000 }),
      escritura: crearLimitador({ maximo: escritura, ventana: 60_000 }),
      admin: crearLimitador({ maximo: 2, ventana: 60_000 }),
    },
  });

  /**
   * Envía una petición como lo haría la aplicación.
   */
  const pedir = (ruta, { method = 'GET', body, headers = {} } = {}) =>
    atender(
      new Request(`http://localhost${ruta}`, {
        method,
        headers: {
          ...(body !== undefined && { 'Content-Type': 'application/json', Origin: ORIGEN }),
          ...headers,
        },
        body:
          body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      }),
      { ip: '1.1.1.1' },
    );

  return { almacen, pedir };
};

describe('API de productos', () => {
  let api;
  beforeEach(() => (api = montar()));

  it('lista los 100 productos iniciales dentro de data, con cabeceras de seguridad', async () => {
    const respuesta = await api.pedir('/bp/products');

    assert.equal(respuesta.status, 200);
    assert.equal((await respuesta.json()).data.length, 100);
    assert.equal(respuesta.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(respuesta.headers.get('cache-control'), 'no-store');
  });

  it('devuelve un producto por id y 404 si no existe', async () => {
    const existente = await api.pedir('/bp/products/trj-crd');
    const inexistente = await api.pedir('/bp/products/nada');

    assert.equal((await existente.json()).id, 'trj-crd');
    assert.equal(inexistente.status, 404);
    assert.deepEqual(await inexistente.json(), {
      name: 'NotFoundError',
      message: 'Not product found with that identifier',
    });
  });

  it('rechaza otros sitios y la visita directa desde el navegador', async () => {
    const otroSitio = await api.pedir('/bp/products', { headers: { Origin: 'https://otro.com' } });
    const cruzada = await api.pedir('/bp/products', {
      headers: { 'Sec-Fetch-Site': 'cross-site' },
    });
    const directa = await api.pedir('/bp/products', { headers: { 'Sec-Fetch-Mode': 'navigate' } });

    assert.deepEqual([otroSitio.status, cruzada.status, directa.status], [403, 403, 403]);
  });

  it('crea un producto válido y descarta los campos ajenos al contrato', async () => {
    const respuesta = await api.pedir('/bp/products', {
      method: 'POST',
      body: { ...valido, esAdmin: true },
    });

    assert.equal(respuesta.status, 200);
    assert.deepEqual(await respuesta.json(), {
      message: 'Product added successfully',
      data: valido,
    });
    assert.equal(await api.almacen.existe('nuevo-1'), true);
  });

  it('responde 400 con los errores de cada campo inválido', async () => {
    const respuesta = await api.pedir('/bp/products', {
      method: 'POST',
      body: {
        id: 'a b',
        name: 'abc',
        description: 'x'.repeat(201),
        logo: 'javascript:alert(1)',
        date_release: '2020-01-01',
        date_revision: '2021-02-30',
      },
    });

    const { name, errors } = await respuesta.json();
    assert.equal(respuesta.status, 400);
    assert.equal(name, 'BadRequestError');
    assert.deepEqual(errors.map(({ property }) => property).sort(), [
      'date_release',
      'date_revision',
      'description',
      'id',
      'logo',
      'name',
    ]);
  });

  it('rechaza un identificador repetido y respeta el tope de productos', async () => {
    const repetido = await api.pedir('/bp/products', {
      method: 'POST',
      body: { ...valido, id: 'trj-crd' },
    });
    const lleno = await montar({ maximoProductos: 100 }).pedir('/bp/products', {
      method: 'POST',
      body: valido,
    });

    assert.equal(repetido.status, 400);
    assert.equal((await repetido.json()).message, 'Duplicate identifier found in the database');
    assert.equal(lleno.status, 400);
    assert.equal((await lleno.json()).message, 'Product limit reached');
  });

  it('rechaza cuerpos que no son JSON, demasiado grandes o con otro tipo de contenido', async () => {
    const roto = await api.pedir('/bp/products', { method: 'POST', body: '{roto' });
    const grande = await api.pedir('/bp/products', {
      method: 'POST',
      body: { ...valido, description: 'x'.repeat(5000) },
    });
    const otroTipo = await api.pedir('/bp/products', {
      method: 'POST',
      body: valido,
      headers: { 'Content-Type': 'text/plain' },
    });

    assert.deepEqual([roto.status, grande.status, otroTipo.status], [400, 413, 415]);
  });

  it('actualiza el producto de la ruta y rechaza uno inexistente', async () => {
    const existente = await api.pedir('/bp/products/trj-crd', {
      method: 'PUT',
      body: { ...valido, id: 'otro-id' },
    });
    const inexistente = await api.pedir('/bp/products/nada', { method: 'PUT', body: valido });

    assert.equal(existente.status, 200);
    assert.deepEqual(await existente.json(), {
      message: 'Product updated successfully',
      data: { ...valido, id: 'trj-crd' },
    });
    assert.equal(await api.almacen.existe('otro-id'), false);
    assert.equal(inexistente.status, 404);
  });

  it('al editar conserva una liberación pasada, pero no acepta otra fecha pasada', async () => {
    const antiguo = {
      ...valido,
      id: 'antiguo',
      date_release: '2026-12-01',
      date_revision: '2027-12-01',
    };
    await api.almacen.guardar(antiguo);

    const conservada = await api.pedir('/bp/products/antiguo', {
      method: 'PUT',
      body: { ...antiguo, name: 'Nombre cambiado' },
    });
    const cambiada = await api.pedir('/bp/products/antiguo', {
      method: 'PUT',
      body: { ...antiguo, date_release: '2026-12-02', date_revision: '2027-12-02' },
    });

    assert.equal(conservada.status, 200);
    assert.equal(cambiada.status, 400);
    assert.deepEqual(
      (await cambiada.json()).errors.map(({ property }) => property),
      ['date_release'],
    );
  });

  it('elimina un producto y avisa si no existe', async () => {
    const primera = await api.pedir('/bp/products/trj-crd', { method: 'DELETE' });
    const segunda = await api.pedir('/bp/products/trj-crd', { method: 'DELETE' });

    assert.deepEqual(await primera.json(), { message: 'Product removed successfully' });
    assert.equal(segunda.status, 404);
  });

  it('verifica si un identificador existe', async () => {
    const existe = await api.pedir('/bp/products/verification/trj-crd');
    const libre = await api.pedir('/bp/products/verification/libre');
    const larga = await api.pedir(`/bp/products/verification/${'x'.repeat(11)}`);

    assert.equal(await existe.json(), true);
    assert.equal(await libre.json(), false);
    assert.equal(await larga.json(), false);
  });

  it('limita las escrituras por cliente', async () => {
    const limitada = montar({ escritura: 1 });
    await limitada.pedir('/bp/products/trj-crd', { method: 'DELETE' });
    const respuesta = await limitada.pedir('/bp/products/trj-deb', { method: 'DELETE' });

    assert.equal(respuesta.status, 429);
    assert.equal(respuesta.headers.get('retry-after'), '60');
  });

  it('responde 404 en rutas desconocidas y 405 en métodos no admitidos', async () => {
    const ruta = await api.pedir('/bp/otra');
    const metodo = await api.pedir('/bp/products', { method: 'PATCH' });

    assert.deepEqual([ruta.status, metodo.status], [404, 405]);
  });
});

describe('Administración', () => {
  const restaurar = (api, clave) =>
    api.pedir('/bp/admin/restaurar', {
      method: 'POST',
      headers: clave ? { Authorization: `Bearer ${clave}` } : {},
    });

  it('queda desactivada si no hay contraseña configurada', async () => {
    assert.equal((await restaurar(montar(), 'cualquiera')).status, 404);
  });

  it('rechaza una contraseña incorrecta y limita los intentos', async () => {
    const api = montar({ claveAdmin: 'secreta' });

    assert.equal((await restaurar(api, 'mala')).status, 401);
    assert.equal((await restaurar(api)).status, 401);
    assert.equal((await restaurar(api, 'secreta')).status, 429);
  });

  it('restaura los productos iniciales con la contraseña correcta', async () => {
    const api = montar({ claveAdmin: 'secreta' });
    await api.pedir('/bp/products/trj-crd', { method: 'DELETE' });

    const respuesta = await restaurar(api, 'secreta');

    assert.equal(respuesta.status, 200);
    assert.deepEqual(await respuesta.json(), { restaurados: 100 });
    assert.equal(await api.almacen.existe('trj-crd'), true);
  });
});

describe('Validación', () => {
  it('acepta iconos incluidos e imágenes https, y rechaza el resto', () => {
    assert.equal(esLogoValido('assets/imagenes/productos/prestamo.svg'), true);
    assert.equal(esLogoValido('https://ejemplo.com/logo.png'), true);
    assert.equal(esLogoValido('https://ejemplo.com/img/logo.JPEG?v=2'), true);
    assert.equal(esLogoValido('https://ejemplo.com/logo.webp'), true);
    assert.equal(esLogoValido('https://ejemplo.com/pagina.html'), false);
    assert.equal(esLogoValido('https://ejemplo.com/documento.pdf?x=.png'), false);
    assert.equal(esLogoValido('https://ejemplo.com/'), false);
    assert.equal(esLogoValido('http://ejemplo.com/logo.png'), false);
    assert.equal(esLogoValido('data:image/svg+xml,<svg/>'), false);
    assert.equal(esLogoValido('assets/../../secreto.svg'), false);
  });

  it('admite un día de margen por la diferencia de zona horaria', () => {
    const ayer = { ...valido, date_release: '2027-01-09', date_revision: '2028-01-09' };
    const anteayer = { ...valido, date_release: '2027-01-08', date_revision: '2028-01-08' };

    assert.ok(validarProducto(ayer, HOY).producto);
    assert.ok(validarProducto(anteayer, HOY).errores.date_release);
  });

  it('crea el catálogo con fechas desde el día indicado y revisiones válidas', () => {
    const catalogo = crearCatalogo(new Date('2027-12-01T23:30:00Z'));

    assert.equal(catalogo[0].date_release, '2027-12-01');
    assert.ok(catalogo.some(({ date_release }) => date_release === '2028-02-29'));
    for (const { date_release, date_revision } of catalogo) {
      assert.equal(date_revision, sumarUnAnio(date_release));
    }
  });

  it('calcula la revisión del 29 de febrero como el 28 del año siguiente', () => {
    assert.equal(sumarUnAnio('2028-02-29'), '2029-02-28');
    assert.equal(sumarUnAnio('2027-06-15'), '2028-06-15');
  });
});
