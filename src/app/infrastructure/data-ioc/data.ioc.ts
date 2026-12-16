import { EnvironmentProviders, Provider } from '@angular/core';

import { provideCore } from './core-ioc/core.ioc';
import { PRODUCTO_PROVIDERS } from './producto-ioc/producto.ioc';

/**
 * Reúne todos los proveedores de datos de la aplicación.
 *
 * @returns Los proveedores para la configuración de la app.
 */
export const provideData = (): (Provider | EnvironmentProviders)[] => [
  provideCore(),
  ...PRODUCTO_PROVIDERS,
];
