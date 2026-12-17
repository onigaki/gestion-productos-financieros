import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { provideData } from '@infrastructure';

import { routes } from './app.routes';
import { TituloTraducidoStrategy } from './presentation/aplicacion/titulo-traducido.strategy';

/**
 * Configuración global: enrutador, idiomas y acceso a datos.
 *
 * @remarks
 * `withComponentInputBinding` entrega el `:id` de la ruta como input del formulario, sin
 * leer `ActivatedRoute`.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useClass: TituloTraducidoStrategy },
    provideTranslateService({
      lang: 'es',
      fallbackLang: 'es',
      loader: provideTranslateHttpLoader({ prefix: 'assets/i18n/', suffix: '.json' }),
    }),
    provideData(),
  ],
};
