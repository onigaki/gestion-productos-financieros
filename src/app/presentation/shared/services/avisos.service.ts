import { Injectable, computed, signal } from '@angular/core';

import { DURACION_AVISO } from '../const';
import { Aviso } from '../interfaces';
import { TipoAviso } from '../types';

/**
 * Muestra un aviso a la vez y lo cierra solo cuando pasa su tiempo. La cuenta se detiene
 * mientras el aviso tiene el puntero o el foco encima.
 */
@Injectable({ providedIn: 'root' })
export class AvisosService {
  /**
   * Aviso visible, o `null` si no hay ninguno.
   */
  private readonly actual = signal<Aviso | null>(null);
  /**
   * Cuenta pendiente para cerrar el aviso.
   */
  private temporizador?: ReturnType<typeof setTimeout>;
  /**
   * Momento en que empezó la cuenta actual, en milisegundos.
   */
  private inicio = 0;
  /**
   * Tiempo que le falta al aviso, en milisegundos.
   */
  private restante = 0;
  /**
   * Último identificador asignado.
   */
  private siguienteId = 0;

  /**
   * Aviso visible, como lista de cero o un elemento.
   */
  public readonly visibles = computed(() => {
    const aviso = this.actual();

    return aviso ? [aviso] : [];
  });

  /**
   * Muestra un aviso nuevo; reemplaza al que estuviera visible.
   *
   * @param tipo - Acción confirmada.
   * @param parametros - Valores que completan el mensaje.
   */
  public mostrar(tipo: TipoAviso, parametros?: object): void {
    this.detener();
    this.actual.set({ id: ++this.siguienteId, tipo, clave: `avisos.${tipo}`, parametros });
    this.restante = DURACION_AVISO;
    this.reanudar();
  }

  /**
   * Detiene la cuenta y guarda el tiempo que le falta.
   */
  public pausar(): void {
    if (!this.temporizador) return;

    this.detener();
    this.restante -= Date.now() - this.inicio;
  }

  /**
   * Continúa la cuenta con el tiempo que le faltaba.
   */
  public reanudar(): void {
    if (!this.actual() || this.temporizador) return;

    this.inicio = Date.now();
    this.temporizador = setTimeout(() => this.cerrar(), this.restante);
  }

  /**
   * Oculta el aviso visible.
   */
  public cerrar(): void {
    this.detener();
    this.actual.set(null);
  }

  /**
   * Cancela la cuenta pendiente.
   */
  private detener(): void {
    clearTimeout(this.temporizador);
    this.temporizador = undefined;
  }
}
