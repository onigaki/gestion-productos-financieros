import {
  Mapper,
  ProductoEntity,
  ProductoModel,
  ProductoRequest,
  ProductoRequestEntity,
} from '@domain';

/**
 * Quita la hora para que la zona horaria del navegador no cambie el día.
 *
 * @param valor - Fecha que puede incluir hora.
 * @returns La fecha con formato `YYYY-MM-DD`.
 */
const soloFecha = (valor: string) => valor.slice(0, 10);

/**
 * Convierte productos entre la forma de la API y la de la aplicación.
 */
export class ProductoMapper implements Mapper<ProductoEntity, ProductoModel> {
  /**
   * Convierte la respuesta de la API en un modelo.
   *
   * @param entity - Producto recibido.
   * @returns El producto de la aplicación.
   */
  public mapFrom(entity: ProductoEntity): ProductoModel {
    return new ProductoModel({
      id: entity.id,
      nombre: entity.name,
      descripcion: entity.description,
      logo: entity.logo,
      fechaLiberacion: soloFecha(entity.date_release),
      fechaRevision: soloFecha(entity.date_revision),
    });
  }

  /**
   * Convierte los datos de la aplicación en la petición de la API.
   *
   * @param request - Datos del producto.
   * @returns La petición lista para enviar.
   */
  public mapRequestFrom(request: ProductoRequest): ProductoRequestEntity {
    return {
      body: {
        id: request.id,
        name: request.nombre,
        description: request.descripcion,
        logo: request.logo,
        date_release: request.fechaLiberacion,
        date_revision: request.fechaRevision,
      },
    };
  }
}
