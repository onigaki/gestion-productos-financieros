import { Component, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { IProductoInteractor } from '@application/interactors/contracts';
import { ExcepcionClienteError, MENSAJES_ERROR } from '@domain';

import { CampoFormularioComponent } from '../../components/campo-formulario';
import { LOGOS_SUGERIDOS } from '../../shared/const';
import {
  aFechaTexto,
  crearFormularioProducto,
  mensajeDeError,
  sumarUnAnio,
} from '../../shared/utils';
import { idUnico } from '../../shared/validators';

/**
 * Pantalla para registrar o editar un producto.
 */
@Component({
  selector: 'app-formulario-producto',
  imports: [ReactiveFormsModule, TranslatePipe, CampoFormularioComponent],
  templateUrl: './formulario-producto.component.html',
  styleUrl: './formulario-producto.component.scss',
})
export class FormularioProductoComponent {
  private readonly iProductoInteractor = inject(IProductoInteractor);
  private readonly router = inject(Router);
  private readonly traductor = inject(TranslateService);

  /**
   * Identificador tomado de la ruta; solo existe al editar.
   */
  public readonly id = input<string>();

  /**
   * Formulario del producto.
   */
  protected readonly formulario = crearFormularioProducto(idUnico(this.iProductoInteractor));
  /**
   * Campos de texto, en el orden en que se muestran.
   */
  protected readonly campos = [
    { nombre: 'id', tipo: 'text' },
    { nombre: 'nombre', tipo: 'text' },
    { nombre: 'descripcion', tipo: 'text' },
    { nombre: 'logo', tipo: 'text' },
    { nombre: 'fechaLiberacion', tipo: 'date' },
    { nombre: 'fechaRevision', tipo: 'date' },
  ] as const;
  /**
   * Logos sugeridos en su campo; también se admite cualquier otra dirección.
   */
  protected readonly logos = LOGOS_SUGERIDOS;
  /**
   * Primera fecha de liberación permitida.
   */
  protected readonly hoy = aFechaTexto();
  /**
   * Indica si hay un envío en curso.
   */
  protected readonly enviando = signal(false);
  /**
   * Clave de traducción del error al guardar.
   */
  protected readonly claveError = signal<string | null>(null);
  /**
   * Cambios del formulario; permite refrescar la vista sin Zone.js.
   */
  private readonly eventos = toSignal(this.formulario.events);

  public constructor() {
    const { fechaLiberacion, fechaRevision, logo } = this.formulario.controls;

    fechaLiberacion.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((fecha) => fechaRevision.setValue(sumarUnAnio(fecha)));

    logo.valueChanges.pipe(takeUntilDestroyed()).subscribe((texto) => this.completarLogo(texto));
  }

  /**
   * Si se eligió una sugerencia por su título, escribe en el campo la ruta del icono.
   *
   * @param texto - Contenido actual del campo de logo.
   */
  private completarLogo(texto: string): void {
    const elegido = this.logos.find(({ clave }) => this.traductor.instant(clave) === texto);

    if (elegido) this.formulario.controls.logo.setValue(elegido.ruta);
  }

  /**
   * Error visible de un campo.
   *
   * @param nombre - Nombre del campo.
   * @returns El mensaje, o `null` si no hay que mostrarlo.
   */
  protected error(nombre: keyof typeof this.formulario.controls) {
    this.eventos();

    return mensajeDeError(this.formulario.controls[nombre]);
  }

  /**
   * Indica si el formulario puede enviarse.
   *
   * @returns `true` si es válido y no hay un envío en curso.
   */
  protected puedeEnviar(): boolean {
    this.eventos();

    return this.formulario.valid && !this.enviando();
  }

  /**
   * Limpia los campos y los mensajes.
   */
  protected reiniciar(): void {
    this.formulario.reset();
    this.claveError.set(null);
  }

  /**
   * Guarda el producto y vuelve al listado.
   */
  protected enviar(): void {
    if (!this.puedeEnviar()) return;

    this.enviando.set(true);
    this.claveError.set(null);

    this.iProductoInteractor
      .crearProducto(this.formulario.getRawValue())
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => this.router.navigateByUrl('/'),
        error: (error: unknown) =>
          this.claveError.set(
            error instanceof ExcepcionClienteError ? error.claveMensaje : MENSAJES_ERROR.inesperado,
          ),
      });
  }
}
