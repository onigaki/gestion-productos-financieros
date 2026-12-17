import {
  Component,
  ElementRef,
  computed,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { LogoProductoComponent } from '../logo-producto';
import { LOGOS_SUGERIDOS } from '../../../shared/const';

/**
 * Campo para elegir el logo de un producto entre los iconos incluidos o con una dirección propia.
 *
 * @remarks
 * Funciona como control de formulario y su valor es siempre la dirección de la imagen. Usa el
 * atributo nativo `popover`, que cierra el panel con Escape o al hacer clic fuera.
 */
@Component({
  selector: 'app-selector-logo',
  imports: [TranslatePipe, LogoProductoComponent],
  templateUrl: './selector-logo.component.html',
  styleUrl: './selector-logo.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectorLogoComponent),
      multi: true,
    },
  ],
})
export class SelectorLogoComponent implements ControlValueAccessor {
  /**
   * Identificador del botón que abre el panel; lo enlaza con su etiqueta.
   */
  public readonly idControl = input.required<string>();
  /**
   * Indica si el valor no es válido.
   */
  public readonly invalido = input(false);
  /**
   * Identificador del mensaje de error asociado, si se muestra.
   */
  public readonly idError = input<string | null>(null);

  /**
   * Iconos que se ofrecen.
   */
  protected readonly logos = LOGOS_SUGERIDOS;
  /**
   * Dirección de la imagen elegida.
   */
  protected readonly valor = signal('');
  /**
   * Indica si el control está deshabilitado.
   */
  protected readonly deshabilitado = signal(false);
  /**
   * Título del icono elegido; para una dirección propia, la dirección misma.
   */
  protected readonly titulo = computed(() => {
    const sugerido = this.logos.find(({ ruta }) => ruta === this.valor());

    return sugerido ? this.traductor.instant(sugerido.clave) : this.valor();
  });
  /**
   * Dirección propia que se muestra en el campo de texto; vacía si se eligió un icono.
   */
  protected readonly direccionExterna = computed(() =>
    this.logos.some(({ ruta }) => ruta === this.valor()) ? '' : this.valor(),
  );

  private readonly traductor = inject(TranslateService);
  /**
   * Botón que abre el panel.
   */
  private readonly boton = viewChild.required<ElementRef<HTMLElement>>('boton');
  /**
   * Avisa al formulario de un cambio de valor.
   */
  private alCambiar: (valor: string) => void = () => undefined;
  /**
   * Avisa al formulario de que el campo fue visitado.
   */
  private alTocar: () => void = () => undefined;

  /**
   * Muestra en el campo el valor recibido del formulario.
   *
   * @param valor - Valor del control.
   */
  public writeValue(valor: string | null): void {
    this.valor.set(valor ?? '');
  }

  /**
   * Registra la función que avisa al formulario de un cambio de valor.
   *
   * @param fn - Función que recibe el nuevo valor.
   */
  public registerOnChange(fn: (valor: string) => void): void {
    this.alCambiar = fn;
  }

  /**
   * Registra la función que avisa al formulario de que el campo fue visitado.
   *
   * @param fn - Función que marca el campo como visitado.
   */
  public registerOnTouched(fn: () => void): void {
    this.alTocar = fn;
  }

  /**
   * Bloquea o libera el campo según el estado del control.
   *
   * @param deshabilitado - Indica si el control está deshabilitado.
   */
  public setDisabledState(deshabilitado: boolean): void {
    this.deshabilitado.set(deshabilitado);
  }

  /**
   * Coloca el panel debajo del botón, con su mismo ancho y sin salirse de la pantalla.
   *
   * @param panel - Elemento que se va a mostrar.
   */
  protected ubicar(panel: HTMLElement): void {
    const { bottom, left, width } = this.boton().nativeElement.getBoundingClientRect();

    panel.style.top = `${bottom + 4}px`;
    panel.style.maxHeight = `${window.innerHeight - bottom - 12}px`;
    panel.style.left = `${left}px`;
    panel.style.width = `${width}px`;
  }

  /**
   * Marca el campo como visitado cuando se cierra el panel.
   *
   * @param evento - Evento de cambio de estado del panel.
   */
  protected alCerrar(evento: Event): void {
    if ((evento as ToggleEvent).newState === 'closed') this.alTocar();
  }

  /**
   * Elige uno de los iconos y cierra el panel.
   *
   * @param ruta - Ruta del icono.
   * @param panel - Panel que se cierra.
   */
  protected elegir(ruta: string, panel: HTMLElement): void {
    this.cambiar(ruta);
    panel.hidePopover();
  }

  /**
   * Usa como logo la dirección escrita.
   *
   * @param evento - Evento de entrada del campo de texto.
   */
  protected escribir(evento: Event): void {
    this.cambiar((evento.target as HTMLInputElement).value.trim());
  }

  /**
   * Guarda el valor y avisa al formulario.
   *
   * @param valor - Dirección de la imagen.
   */
  private cambiar(valor: string): void {
    this.valor.set(valor);
    this.alCambiar(valor);
  }
}
