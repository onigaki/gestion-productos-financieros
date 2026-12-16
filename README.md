# Gestión de productos financieros

Aplicación web para administrar un catálogo de productos financieros.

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

La API simulada guarda los datos en memoria: se pierden al reiniciarla. Para usar la API
remota en lugar de la simulada: `npm run start:remote`.

## Funcionalidades

- Listado de productos, con filas de precarga y mensaje de error con reintento.
- Búsqueda por nombre o descripción.
- Selección de 5, 10 o 20 registros.
- Alta de productos con validación de cada campo.
- Edición de productos con el identificador bloqueado.
- Menú de acciones por producto; los más recientes aparecen primero.

## Comandos

| Comando                 | Descripción                       |
| ----------------------- | --------------------------------- |
| `npm start`             | Inicia el servidor de desarrollo  |
| `npm run build`         | Genera la versión de producción   |
| `npm test`              | Ejecuta las pruebas unitarias     |
| `npm run test:coverage` | Ejecuta las pruebas con cobertura |
| `npm run lint`          | Revisa la calidad del código      |
| `npm run format`        | Da formato al código              |

## Tecnologías

Angular 22, TypeScript 6, SCSS, Jest, ESLint y Prettier.

## Arquitectura

El código de `src/app` se organiza en capas. Cada una se documenta con TSDoc.

### Dominio (`domain/`)

Define los datos y contratos del negocio. No depende de Angular ni de las demás capas.

| Carpeta     | Contenido                                  |
| ----------- | ------------------------------------------ |
| `entities/` | Datos tal como viajan hacia y desde la API |
| `models/`   | Datos que usa la aplicación                |
| `requests/` | Datos que la aplicación envía              |
| `common/`   | Contratos base y errores                   |
| `const/`    | Rutas de la API y claves de los mensajes   |

### Aplicación (`application/`)

Coordina las acciones sobre los productos. El recorrido de una petición es:

`Interactor → UseCase → Repository → Adapter`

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

Las pantallas. Se cargan de forma diferida y los textos se traducen (español e inglés).

| Carpeta       | Contenido                                      |
| ------------- | ---------------------------------------------- |
| `aplicacion/` | Componente raíz, cabecera y títulos traducidos |
| `productos/`  | Rutas y pantallas de productos                 |

Los textos están en `public/assets/i18n`.
