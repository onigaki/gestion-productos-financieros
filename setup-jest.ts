import { setupZonelessTestEnv } from 'jest-preset-angular/setup-env/zoneless';

/** La app no usa zone.js, así que las pruebas corren con la misma detección de cambios. */
setupZonelessTestEnv();
