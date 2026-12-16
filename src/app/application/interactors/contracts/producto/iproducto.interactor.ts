import { Observable } from 'rxjs';

import { ProductoModel, ProductoRequest } from '@domain';

/**
 * Contrato de entrada de la presentación a los productos.
 */
export abstract class IProductoInteractor {
  /**
   * Obtiene todos los productos.
   *
   * @returns La lista de productos.
   */
  public abstract obtenerProductos(): Observable<ProductoModel[]>;
  /**
   * Obtiene un producto.
   *
   * @param id - Identificador del producto.
   * @returns El producto, o un error si no existe.
   */
  public abstract obtenerProducto(id: string): Observable<ProductoModel>;
  /**
   * Crea un producto.
   *
   * @param parametros - Datos del producto nuevo.
   * @returns Se completa al crearlo.
   */
  public abstract crearProducto(parametros: ProductoRequest): Observable<void>;
  /**
   * Actualiza un producto.
   *
   * @param parametros - Datos del producto.
   * @returns Se completa al actualizarlo.
   */
  public abstract actualizarProducto(parametros: ProductoRequest): Observable<void>;
  /**
   * Elimina un producto.
   *
   * @param id - Identificador del producto.
   * @returns Se completa al eliminarlo.
   */
  public abstract eliminarProducto(id: string): Observable<void>;
  /**
   * Comprueba si un identificador ya existe.
   *
   * @param id - Identificador por verificar.
   * @returns `true` si ya existe.
   */
  public abstract verificarProducto(id: string): Observable<boolean>;
}
