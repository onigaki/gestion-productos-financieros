# Gestión de productos financieros

Aplicación web para administrar un catálogo de productos financieros: listar, buscar, crear, editar y eliminar. Su interfaz se adapta a móvil, tablet y escritorio, y está disponible en español e inglés.

## Requisitos

- Node.js 22.22.3, 24.15.0 o 26 en adelante
- npm 11

## Instalación

```bash
npm install
```

## Ejecución

Se usan dos terminales:

```bash
npm run api-local   # API simulada en http://localhost:3002
npm start           # aplicación en http://localhost:4200
```

La API simulada reproduce el contrato de la API real, guarda los datos en memoria (se pierden al reiniciarla) y carga 100 productos de ejemplo ficticios, con fechas de liberación que empiezan el día en que se inicia o se restaura. Solo escucha en el propio equipo (`127.0.0.1`).

Su configuración es opcional y se toma del archivo `.env`, que no se versiona. Para crearlo se copia la plantilla:

```bash
cp .env.example .env
```

Para usar la API remota en lugar de la simulada:

```bash
npm run start:remote
```

> Durante el desarrollo la API remota respondió `503`, por lo que las pruebas manuales se hicieron contra la API simulada. La aplicación muestra ese error con un mensaje y un botón para reintentar.

## Funcionalidades

| Código | Funcionalidad                                                                         |
| ------ | ------------------------------------------------------------------------------------- |
| F1     | Listado con filas de precarga (_skeleton_), mensaje de error y reintento              |
| F2     | Búsqueda por nombre o descripción, sin distinguir mayúsculas ni acentos               |
| F3     | Total de resultados y selección de 5, 10 o 20 registros por página, con paginador     |
| F4     | Alta con validación de cada campo; el ID se comprueba con el servicio de verificación |
| F5     | Edición desde el menú de acciones, con el ID bloqueado y las mismas validaciones      |
| F6     | Eliminación desde el menú de acciones, con ventana de confirmación                    |

Detalles de comportamiento:

- Los productos más recientes aparecen primero.
- La fecha de liberación debe ser igual o posterior a hoy; al editar se conserva la fecha guardada aunque ya haya pasado.
- La fecha de revisión se calcula automáticamente un año después de la de liberación.
- El logo se elige entre iconos incluidos o con la dirección `https` de una imagen propia (png, jpg, webp o svg).
- Los errores de la API (conexión, validación, permisos, recurso no encontrado) se muestran con un mensaje visible.
- Al crear, editar o eliminar un producto aparece un aviso breve abajo de la pantalla, con un color y un icono por acción, que se cierra solo.
- Una dirección inexistente muestra una página de no encontrada con un enlace al inicio.
- El idioma se cambia desde el listado.

## Comandos

| Comando                 | Descripción                                  |
| ----------------------- | -------------------------------------------- |
| `npm start`             | Inicia el servidor de desarrollo             |
| `npm run start:remote`  | Inicia el servidor usando la API remota      |
| `npm run api-local`     | Inicia la API simulada                       |
| `npm run build`         | Genera la versión de producción              |
| `npm test`              | Ejecuta las pruebas unitarias                |
| `npm run test:api`      | Ejecuta las pruebas de la API simulada       |
| `npm run test:coverage` | Ejecuta las pruebas con informe de cobertura |
| `npm run lint`          | Revisa la calidad del código y los TSDoc     |
| `npm run format`        | Da formato al código                         |

## Tecnologías

Angular 22 (componentes _standalone_, _signals_ y sin Zone.js), TypeScript 6 en modo estricto, SCSS, Jest, ESLint, Prettier y ngx-translate. La tipografía es [Inter](https://rsms.me/inter/), empaquetada con la aplicación.

No se usan frameworks de estilos ni componentes prefabricados: la interfaz está construida con CSS propio y elementos nativos (`popover`, `dialog`, `select`).

## Arquitectura

El código de `src/app` se organiza en cuatro capas. Cada una se documenta con TSDoc y ESLint impide las importaciones entre capas que no estén permitidas.

El recorrido de una petición es:

`Componente → Interactor → UseCase → Repository → Adapter → API`

La respuesta vuelve por el mismo camino. Los errores viajan por el flujo de RxJS y la presentación los traduce a un mensaje.

### Dominio (`domain/`)

Define los datos y contratos del negocio. No depende de Angular ni de las demás capas.

| Carpeta     | Contenido                                     |
| ----------- | --------------------------------------------- |
| `entities/` | Datos tal como viajan hacia y desde la API    |
| `models/`   | Datos que usa la aplicación                   |
| `requests/` | Datos que la aplicación envía                 |
| `common/`   | Contratos base y errores                      |
| `const/`    | Rutas de la API, límites y claves de mensajes |

### Aplicación (`application/`)

Coordina las acciones sobre los productos.

| Carpeta         | Contenido                                            |
| --------------- | ---------------------------------------------------- |
| `interactors/`  | Única puerta de la presentación hacia las acciones   |
| `usecases/`     | Una acción por clase                                 |
| `repositories/` | Traducen entre la API y la aplicación                |
| `mappers/`      | Conversión entre entidades, modelos y peticiones     |
| `adapters/`     | Contrato de la API, que implementa `infrastructure/` |

### Infraestructura (`infrastructure/`)

Conecta la aplicación con el exterior.

| Carpeta         | Contenido                                            |
| --------------- | ---------------------------------------------------- |
| `adapters/`     | Llamadas HTTP a la API                               |
| `interceptors/` | Encabezado `authorId` y manejo de errores            |
| `data-ioc/`     | Inyección de dependencias: contrato e implementación |

### Presentación (`presentation/`)

Las pantallas, que se cargan de forma diferida.

| Carpeta                 | Contenido                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| `aplicacion/`           | Componente raíz, cabecera, cambio de idioma y títulos traducidos                               |
| `productos/pages/`      | Pantallas: listado y formulario de alta y edición                                              |
| `productos/components/` | Componentes reutilizables: tabla, menú de acciones, paginador, selector de logo y confirmación |
| `productos/shared/`     | Utilidades, validadores y constantes de la funcionalidad                                       |

## Diseño adaptable

Se usa únicamente CSS nativo. Los puntos de corte están en un solo archivo, [`src/styles/_responsive.scss`](src/styles/_responsive.scss), que reutilizan todos los componentes:

| Tamaño     | Ancho           | Comportamiento                                                                 |
| ---------- | --------------- | ------------------------------------------------------------------------------ |
| Móvil      | menos de 640 px | Filas con datos etiquetados, columna única, contador y cantidad sobre la lista |
| Tablet     | 640 a 1023 px   | Tabla completa ajustada al ancho, sin desplazamiento horizontal                |
| Escritorio | 1024 px o más   | Tabla completa                                                                 |

En móvil la lista admite deslizar el dedo para cambiar de página. Se respeta la preferencia de movimiento reducido del sistema.

## Idiomas

La aplicación se traduce con ngx-translate. Los textos están en `public/assets/i18n` (`es.json` y `en.json`) y el idioma se cambia desde la cabecera. Los datos de los productos se muestran tal como los entrega la API.

## Seguridad

La aplicación no tiene inicio de sesión: cualquiera puede consultar y modificar los productos de ejemplo. Por eso la protección está en el servidor y no depende de lo que haga el navegador, que puede manipularse con DevTools o herramientas como `curl`.

| Medida                                                                           | Dónde     |
| -------------------------------------------------------------------------------- | --------- |
| Validación de cada campo con las mismas reglas, leídas de `reglas-producto.json` | API y app |
| Solo se guardan los campos del contrato; el resto se descarta                    | API       |
| Logo limitado a iconos incluidos o imágenes `https` (png, jpg, webp o svg)       | API y app |
| Tamaño máximo del cuerpo (4 KB) y tipo `application/json`                        | API       |
| Límite de peticiones por cliente (lectura, escritura y administración)           | API       |
| Tope de 300 productos                                                            | API       |
| Rechazo de peticiones de otros sitios y de visitas directas desde el navegador   | API       |
| Cabeceras de seguridad (`nosniff`, `no-store`, CSP restrictiva)                  | API       |
| Sin HTML dinámico, almacenamiento local ni secretos en el código publicado       | App       |

El encabezado `authorId` forma parte del contrato, pero no es un secreto: viaja en el código del navegador.

La única contraseña es la de administración (`API_CLAVE_ADMIN`), que permite restaurar los productos iniciales:

```bash
curl -X POST -H "Authorization: Bearer <contraseña>" http://127.0.0.1:3002/bp/admin/restaurar
```

Nunca la usa la aplicación. Se compara en tiempo constante y tiene su propio límite de intentos. Si no se define, la administración queda desactivada.

## Pruebas y calidad

- 123 pruebas unitarias de la aplicación con Jest y cobertura superior al 98 % de sentencias (`npm run test:coverage`).
- 20 pruebas de la API simulada con el ejecutor de pruebas de Node (`npm run test:api`).
- ESLint con reglas de Angular, accesibilidad de plantillas, límites entre capas y sintaxis TSDoc.
- Prettier para el formato.
