import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslateService } from '@ngx-translate/core';
import { EMPTY, of } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';

import en from '../../../../public/assets/i18n/en.json';
import es from '../../../../public/assets/i18n/es.json';
import { appConfig } from '../../app.config';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        {
          provide: IProductoInteractor,
          useValue: { obtenerProductos: () => of([]), obtenerProducto: () => EMPTY },
        },
      ],
    });
    const traductor = TestBed.inject(TranslateService);
    traductor.setTranslation('es', es);
    traductor.setTranslation('en', en);
  });

  it('cambia el idioma desde la cabecera', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const elemento: HTMLElement = fixture.nativeElement;
    const ingles = elemento.querySelectorAll('button')[1];

    ingles.click();
    await fixture.whenStable();

    expect(ingles.getAttribute('aria-pressed')).toBe('true');
    expect(TestBed.inject(TranslateService).instant('productos.titulo')).toBe('Financial products');
    expect(document.documentElement.lang).toBe('en');
  });

  it.each([
    ['/', 'Productos financieros'],
    ['/productos/nuevo', 'Formulario de Registro'],
    ['/productos/trj-crd/editar', 'Formulario de Edición'],
    ['/no-existe', 'Página no encontrada'],
    ['/productos/a/b/c', 'Página no encontrada'],
  ])('la ruta %s muestra y titula "%s"', async (url, encabezado) => {
    const arnes = await RouterTestingHarness.create(url);
    await arnes.fixture.whenStable();

    expect(arnes.routeNativeElement?.textContent).toContain(encabezado);
    expect(TestBed.inject(Title).getTitle()).toBe(encabezado);
  });

  it('la página no encontrada ofrece volver al inicio', async () => {
    const arnes = await RouterTestingHarness.create('/no-existe');
    await arnes.fixture.whenStable();
    const enlace = arnes.routeNativeElement?.querySelector('a');

    expect(enlace?.getAttribute('href')).toBe('/');
    expect(enlace?.textContent?.trim()).toBe('Volver al inicio');
  });

  it.each([
    ['/', true],
    ['/?pagina=2', true],
    ['/productos/nuevo', false],
    ['/productos/trj-crd/editar', false],
    ['/no-existe', false],
  ])('en la ruta %s el selector de idioma visible es %s', async (url, visible) => {
    const arnes = await RouterTestingHarness.create();
    const fixture = TestBed.createComponent(AppComponent);
    await arnes.navigateByUrl(url);
    await fixture.whenStable();

    expect(!!fixture.nativeElement.querySelector('.cabecera__idiomas')).toBe(visible);
  });
});
