# Gestión de productos financieros

Aplicación web en Angular para administrar un catálogo de productos financieros: listar, buscar, crear, editar y eliminar. Funciona en móvil, tablet y escritorio, y está disponible en español e inglés.

Consume el backend oficial del reto ([repo-interview](#backend-oficial)) e incluye una API local con el mismo contrato y 100 productos de ejemplo, para trabajar sin depender de él.

**Demostración:** [onigaki.co/productos-financieros](https://onigaki.co/productos-financieros/)

## Capturas

### Escritorio

| Listado                                          | Validaciones del formulario                                        |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| ![Listado de productos](capturas/01-listado.png) | ![Formulario con errores](capturas/02-formulario-validaciones.png) |

| Edición                                           | Aviso al guardar cambios                                     |
| ------------------------------------------------- | ------------------------------------------------------------ |
| ![Formulario de edición](capturas/03-edicion.png) | ![Aviso de cambios guardados](capturas/04-edicion-aviso.png) |

| Confirmación de eliminación                                           | Aviso al eliminar                                       |
| --------------------------------------------------------------------- | ------------------------------------------------------- |
| ![Confirmación de eliminación](capturas/05-eliminar-confirmacion.png) | ![Aviso de eliminación](capturas/06-eliminar-aviso.png) |

![Página no encontrada](capturas/07-no-encontrada.png)

### Móvil

| Listado                                                                      | Formulario                                                                         | Confirmación                                                                                    | Aviso                                                                             |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| <img src="capturas/08-movil-listado.png" alt="Listado en móvil" width="200"> | <img src="capturas/09-movil-formulario.png" alt="Formulario en móvil" width="200"> | <img src="capturas/10-movil-eliminar-confirmacion.png" alt="Confirmación en móvil" width="200"> | <img src="capturas/11-movil-eliminar-aviso.png" alt="Aviso en móvil" width="200"> |

## Inicio rápido

Requisitos: Node.js 22.22.3, 24.15.0 o 26 en adelante, y npm 11.

```bash
npm install
npm run api-local   # API local en http://localhost:3002
npm start           # aplicación en http://localhost:4200
```

Los dos últimos comandos se ejecutan en terminales separadas. La aplicación envía las peticiones de `/bp` al puerto 3002, donde puede correr la API local o el backend oficial.

### Backend oficial

El backend entregado con el reto (`repo-interview`) se ejecuta en su propia carpeta, en lugar de `npm run api-local`:

```bash
npm install
npm run start:dev   # http://localhost:3002
```

Empieza sin productos y los guarda en memoria. No permite peticiones desde otro origen (CORS), por eso la aplicación lo consume a través del proxy de `npm start`.

| Operación    | Ruta                                                 | Respuesta           |
| ------------ | ---------------------------------------------------- | ------------------- |
| Listar       | `GET /bp/products`                                   | `{ data: [...] }`   |
| Verificar ID | `GET /bp/products/verification/:id`                  | `true` o `false`    |
| Crear        | `POST /bp/products`                                  | `{ message, data }` |
| Editar       | `PUT /bp/products/:id`                               | `{ message, data }` |
| Eliminar     | `DELETE /bp/products/:id`                            | `{ message }`       |
| Errores      | `400` datos inválidos o ID repetido, `404` no existe | `{ name, message }` |

### API local

Reproduce el contrato del backend oficial y agrega validación y medidas de seguridad. Carga 100 productos ficticios y los guarda en memoria, así que vuelven a su estado inicial al reiniciarla. Las fechas de liberación se calculan desde el día en que arranca. Solo escucha en el propio equipo (`127.0.0.1`).

Su configuración es opcional y se toma de un archivo `.env`, que no se versiona. La plantilla [`.env.example`](.env.example) describe cada variable:

```bash
cp .env.example .env
```

### Comandos

| Comando                 | Descripción                                |
| ----------------------- | ------------------------------------------ |
| `npm start`             | Servidor de desarrollo                     |
| `npm run api-local`     | API local                                  |
| `npm run build`         | Versión de producción en `dist/`           |
| `npm test`              | Pruebas unitarias de la aplicación         |
| `npm run test:coverage` | Pruebas unitarias con informe de cobertura |
| `npm run test:api`      | Pruebas de la API local                    |
| `npm run lint`          | Calidad del código, accesibilidad y TSDoc  |
| `npm run format`        | Formato del código                         |

## Funcionalidades

| Código | Funcionalidad                                                                        |
| ------ | ------------------------------------------------------------------------------------ |
| F1     | Listado con filas de precarga, mensaje de error y botón para reintentar              |
| F2     | Búsqueda por nombre o descripción, sin distinguir mayúsculas ni acentos              |
| F3     | Total de resultados, paginador y selección de 5, 10 o 20 registros por página        |
| F4     | Alta con validación de cada campo; el ID se comprueba contra la API antes de guardar |
| F5     | Edición desde el menú de acciones de cada fila, con el ID bloqueado                  |
| F6     | Eliminación desde el menú de acciones, con ventana de confirmación                   |

Reglas de negocio:

- La fecha de liberación debe ser hoy o posterior. Al editar se acepta la fecha ya guardada aunque haya pasado.
- La fecha de revisión se calcula sola: un año después de la de liberación.
- El logo se elige entre los iconos incluidos o con la dirección `https` de una imagen (png, jpg, webp o svg).
- Los productos más recientes aparecen primero.

Experiencia de uso:

- Al crear, editar o eliminar aparece un aviso breve en la parte inferior, con un color y un icono por acción.
- Los errores de la API (conexión, validación, permisos, recurso no encontrado) se muestran con un mensaje claro.
- Una dirección inexistente muestra una página de no encontrada con un enlace al listado.
- El idioma se cambia desde la cabecera del listado. Los textos están en [`public/assets/i18n`](public/assets/i18n); los datos de los productos se muestran tal como los entrega la API.

## Arquitectura

El código de [`src/app`](src/app) se divide en cuatro capas. Cada capa se importa por un alias (`@domain`, `@application`, `@infrastructure`) y ESLint rechaza las importaciones que no respetan la dirección de dependencias.

```text
Componente → Interactor → UseCase → Repository → Adapter → API
```

La respuesta vuelve por el mismo camino. Los errores viajan por el flujo de RxJS y la presentación los traduce a un mensaje.

**[`domain/`](src/app/domain)**: datos y contratos del negocio, sin dependencias de Angular.

- `entities/`, `models/` y `requests/`: datos de la API, de la aplicación y de lo que se envía.
- `interfaces/` y `enums/`: forma común del producto y códigos de estado.
- `common/`: contratos base (caso de uso, mapper, parámetros) y errores.
- `const/`: rutas de la API, claves de mensajes y reglas de validación.

**[`application/`](src/app/application)**: coordina las acciones sobre los productos.

- `interactors/`: única puerta de la presentación hacia las acciones.
- `usecases/`: una acción por clase.
- `repositories/` y `mappers/`: traducen entre la API y la aplicación.
- `adapters/`: contrato de la API, que implementa la infraestructura.
- `common/`: utilidades compartidas por los casos de uso.

**[`infrastructure/`](src/app/infrastructure)**: conecta la aplicación con el exterior.

- `adapters/`: llamadas HTTP.
- `interceptors/`: encabezado `authorId` y manejo de errores.
- `data-ioc/`: une cada contrato con su implementación.

**[`presentation/`](src/app/presentation)**: pantallas y componentes, cargados de forma diferida.

- `aplicacion/`: componente raíz, cabecera, avisos y página no encontrada.
- `productos/`: páginas (listado y formulario) y sus componentes (tabla, menú de acciones, paginador, selector de logo y confirmación).
- `shared/`: servicios, validadores, utilidades, tipos, interfaces y constantes comunes.

Las reglas de validación del producto están en un solo archivo, [`reglas-producto.json`](src/app/domain/const/validaciones/reglas-producto.json), que leen la aplicación y la API local. Así ambas validan igual.

### Tecnologías

Angular 22 con componentes _standalone_, _signals_ y sin Zone.js; TypeScript 6 en modo estricto; SCSS; ngx-translate; Jest; ESLint y Prettier. La tipografía [Inter](https://rsms.me/inter/) se empaqueta con la aplicación.

La interfaz no usa frameworks de estilos ni librerías de componentes: está hecha con CSS propio y elementos nativos (`popover`, `dialog`, `select`). Los puntos de corte están en [`_responsive.scss`](src/styles/_responsive.scss):

| Tamaño     | Ancho           | Comportamiento                                                    |
| ---------- | --------------- | ----------------------------------------------------------------- |
| Móvil      | menos de 640 px | Filas con datos etiquetados y cambio de página deslizando el dedo |
| Tablet     | 640 a 1023 px   | Tabla completa ajustada al ancho, sin desplazamiento horizontal   |
| Escritorio | 1024 px o más   | Tabla completa                                                    |

Se respeta la preferencia de movimiento reducido del sistema.

## Seguridad

La aplicación no tiene inicio de sesión, así que cualquiera puede consultar y modificar los productos. Por eso la protección está en el servidor, que no depende de lo que haga el navegador. Estas medidas son de la API local, que también atiende la demostración; el backend oficial solo valida los datos al crear.

| Medida                                                                         | Dónde     |
| ------------------------------------------------------------------------------ | --------- |
| Validación de cada campo con las reglas compartidas                            | API y app |
| Logo limitado a iconos incluidos o imágenes `https` (png, jpg, webp o svg)     | API y app |
| Solo se guardan los campos del contrato; el resto se descarta                  | API       |
| Cuerpo de 4 KB como máximo y de tipo `application/json`                        | API       |
| Límite de peticiones por cliente y tope de 300 productos                       | API       |
| Rechazo de peticiones de otros sitios y de visitas directas desde el navegador | API       |
| Cabeceras de seguridad (`nosniff`, `no-store`, CSP restrictiva)                | API       |
| Sin HTML dinámico, almacenamiento local ni secretos en el código publicado     | App       |

La aplicación envía el encabezado `authorId` que pide el enunciado; el backend oficial lo ignora. No es un secreto: viaja en el código del navegador.

La única contraseña es la de administración (`API_CLAVE_ADMIN`). La aplicación no la usa; solo sirve para restaurar los productos iniciales y, si no se define, la administración queda desactivada.

```bash
curl -X POST -H "Authorization: Bearer <contraseña>" http://127.0.0.1:3002/bp/admin/restaurar
```

## Calidad

- 123 pruebas unitarias con Jest y 98 % de cobertura de sentencias.
- 20 pruebas de la API local con el ejecutor de pruebas de Node.
- ESLint con reglas de Angular, accesibilidad de plantillas, límites entre capas y sintaxis TSDoc.
- Código documentado con TSDoc y formateado con Prettier.
