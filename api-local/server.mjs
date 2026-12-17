/**
 * Servidor local sin dependencias: traduce entre `node:http` y la API estándar de `api.mjs`.
 *
 * @remarks
 * Escucha solo en este equipo y guarda los datos en memoria. La configuración se lee del
 * archivo `.env` (ver `.env.example`).
 *
 * @packageDocumentation
 */
import { createServer } from 'node:http';
import { Readable } from 'node:stream';

import { crearAlmacenMemoria } from './almacen-memoria.mjs';
import { crearApi } from './api.mjs';
import { crearCatalogo } from './catalogo.mjs';
import { crearLimitador } from './limitador.mjs';

/**
 * Puerto de escucha; se cambia con `API_PUERTO`.
 */
const PUERTO = Number(process.env.API_PUERTO ?? 3002);
/**
 * Solo la interfaz local, para que la API no quede expuesta en la red.
 */
const HOST = '127.0.0.1';
/**
 * Un minuto en milisegundos.
 */
const UN_MINUTO = 60 * 1000;

/**
 * API con almacén en memoria y límites de 120 lecturas y 20 escrituras por minuto.
 */
const atender = crearApi({
  almacen: crearAlmacenMemoria(crearCatalogo),
  limitadores: {
    lectura: crearLimitador({ maximo: 120, ventana: UN_MINUTO }),
    escritura: crearLimitador({ maximo: 20, ventana: UN_MINUTO }),
    admin: crearLimitador({ maximo: 5, ventana: 15 * UN_MINUTO }),
  },
  claveAdmin: process.env.API_CLAVE_ADMIN ?? '',
  origenes: (process.env.API_ORIGENES ?? 'http://localhost:4200').split(','),
});

/**
 * Convierte cada petición de Node en una `Request` estándar y devuelve la respuesta de la API.
 */
createServer(async (entrada, salida) => {
  const conCuerpo = !['GET', 'HEAD'].includes(entrada.method);
  const peticion = new Request(`http://${HOST}:${PUERTO}${entrada.url}`, {
    method: entrada.method,
    headers: Object.entries(entrada.headers).flatMap(([nombre, valor]) =>
      [valor].flat().map((uno) => [nombre, uno]),
    ),
    body: conCuerpo ? Readable.toWeb(entrada) : undefined,
    duplex: conCuerpo ? 'half' : undefined,
  });

  const respuesta = await atender(peticion, { ip: entrada.socket.remoteAddress });
  salida.writeHead(respuesta.status, Object.fromEntries(respuesta.headers));
  salida.end(Buffer.from(await respuesta.arrayBuffer()));
}).listen(PUERTO, HOST, () => {
  console.log(`API local en http://${HOST}:${PUERTO}/bp/products`);
  if (!process.env.API_CLAVE_ADMIN) {
    console.log('Administración desactivada: define API_CLAVE_ADMIN en .env para activarla.');
  }
});
