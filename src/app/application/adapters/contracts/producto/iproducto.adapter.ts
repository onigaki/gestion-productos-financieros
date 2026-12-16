import { Observable } from 'rxjs';

import { ProductoEntity, ProductoRequestEntity } from '@domain';

/**
 * Contrato de salida hacia la API de productos.
 */
export abstract class IProductoAdapter {
  /**
   * Obtiene todos los productos.
   *
   * @returns La lista de productos.
   */
  public abstract obtenerProductos(): Observable<ProductoEntity[]>;
  /**
   * Crea un producto.
   *
   * @param parametros - Datos del producto nuevo.
   * @returns Se completa al crearlo.
   */
  public abstract crearProducto(parametros: ProductoRequestEntity): Observable<void>;
  /**
   * Actualiza un producto.
   *
   * @param parametros - Datos del producto.
   * @returns Se completa al actualizarlo.
   */
  public abstract actualizarProducto(parametros: ProductoRequestEntity): Observable<void>;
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
