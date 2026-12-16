import { Mapper, ProductoEntity, ProductoModel } from '@domain';

import { ProductoMapper } from './producto.mapper';

/**
 * Convierte listas de productos.
 */
export class ListaProductoMapper implements Mapper<ProductoEntity[], ProductoModel[]> {
  private readonly productoMapper = new ProductoMapper();

  /**
   * Convierte cada producto recibido.
   *
   * @param entities - Productos recibidos.
   * @returns Los productos de la aplicación.
   */
  public mapFrom(entities: ProductoEntity[]): ProductoModel[] {
    return entities.map((entity) => this.productoMapper.mapFrom(entity));
  }
}
