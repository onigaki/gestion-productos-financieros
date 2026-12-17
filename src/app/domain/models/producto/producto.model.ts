import { DatosProducto } from '../../interfaces';

/**
 * Producto que usa la aplicación.
 */
export class ProductoModel {
  /**
   * Identificador único.
   */
  public readonly id: string;
  /**
   * Nombre del producto.
   */
  public readonly nombre: string;
  /**
   * Descripción del producto.
   */
  public readonly descripcion: string;
  /**
   * Ruta de un icono incluido o dirección `https` de una imagen.
   */
  public readonly logo: string;
  /**
   * Fecha de liberación, con formato `YYYY-MM-DD`.
   */
  public readonly fechaLiberacion: string;
  /**
   * Fecha de revisión, con formato `YYYY-MM-DD`.
   */
  public readonly fechaRevision: string;

  /**
   * Crea el producto a partir de sus datos.
   *
   * @param data - Valores iniciales del producto.
   */
  public constructor(data: DatosProducto) {
    this.id = data.id;
    this.nombre = data.nombre;
    this.descripcion = data.descripcion;
    this.logo = data.logo;
    this.fechaLiberacion = data.fechaLiberacion;
    this.fechaRevision = data.fechaRevision;
  }
}
