import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { ProductoModel } from '@domain';

import { LogoProductoComponent } from '../logo-producto';
import { MenuAccionesComponent } from '../menu-acciones';

/**
 * Tabla de productos, con filas de precarga mientras llegan los datos.
 *
 * @remarks
 * Cuando no hay productos muestra el contenido que recibe entre sus etiquetas.
 */
@Component({
  selector: 'app-tabla-productos',
  imports: [DatePipe, TranslatePipe, LogoProductoComponent, MenuAccionesComponent],
  templateUrl: './tabla-productos.component.html',
  styleUrl: './tabla-productos.component.scss',
})
export class TablaProductosComponent {
  /**
   * Productos que se muestran.
   */
  public readonly productos = input.required<ProductoModel[]>();
  /**
   * Indica si los datos aún se están cargando.
   */
  public readonly cargando = input(false);
  /**
   * Cantidad de filas de precarga.
   */
  public readonly filasPrecarga = input(5);

  /**
   * Se emite con el producto que se quiere editar.
   */
  public readonly editar = output<ProductoModel>();
  /**
   * Se emite con el producto que se quiere eliminar.
   */
  public readonly eliminar = output<ProductoModel>();

  /**
   * Índices de las filas de precarga.
   */
  protected readonly precarga = computed(() =>
    Array.from({ length: this.filasPrecarga() }, (_, indice) => indice),
  );
  /**
   * Columnas de la tabla; `ayuda` indica si llevan icono informativo.
   */
  protected readonly columnas = [
    { clave: 'logo', ayuda: false },
    { clave: 'nombre', ayuda: false },
    { clave: 'descripcion', ayuda: true },
    { clave: 'liberacion', ayuda: true },
    { clave: 'revision', ayuda: true },
  ] as const;
}
