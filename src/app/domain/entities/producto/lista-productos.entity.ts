import { ProductoEntity } from './producto.entity';

/**
 * Respuesta de la API al listar los productos.
 */
export interface ListaProductosEntity {
  /**
   * Productos registrados.
   */
  data: ProductoEntity[];
}
