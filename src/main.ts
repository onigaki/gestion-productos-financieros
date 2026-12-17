/**
 * Punto de entrada: arranca la aplicación con su configuración global.
 *
 * @packageDocumentation
 */
import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config';
import { AppComponent } from './app/presentation/aplicacion/app.component';

bootstrapApplication(AppComponent, appConfig).catch((error) => console.error(error));
