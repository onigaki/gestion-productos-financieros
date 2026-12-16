import { ProductoEntity } from './producto.entity';

/**
 * Petición para crear o actualizar un producto, tal como la espera la API.
 */
export interface ProductoRequestEntity {
  /**
   * Cuerpo de la petición.
   */
  body: ProductoEntity;
}
