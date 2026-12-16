import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { IProductoAdapter } from '@application/adapters/contracts';
import { ListaProductoMapper, ProductoMapper } from '@application/mappers';
import { IProductoRepository } from '@application/repositories/contracts';
import { ProductoModel, ProductoRequest } from '@domain';

/**
 * Traduce entre las entidades de la API y los modelos de la aplicación.
 */
@Injectable()
export class ProductoRepository implements IProductoRepository {
  private readonly iProductoAdapter = inject(IProductoAdapter);
  private readonly listaProductoMapper = new ListaProductoMapper();
  private readonly productoMapper = new ProductoMapper();

  /**
   * {@inheritDoc IProductoRepository.obtenerProductos}
   */
  public obtenerProductos(): Observable<ProductoModel[]> {
    return this.iProductoAdapter
      .obtenerProductos()
      .pipe(map((respuesta) => this.listaProductoMapper.mapFrom(respuesta)));
  }

  /**
   * {@inheritDoc IProductoRepository.crearProducto}
   */
  public crearProducto(parametros: ProductoRequest): Observable<void> {
    return this.iProductoAdapter.crearProducto(this.productoMapper.mapRequestFrom(parametros));
  }

  /**
   * {@inheritDoc IProductoRepository.actualizarProducto}
   */
  public actualizarProducto(parametros: ProductoRequest): Observable<void> {
    return this.iProductoAdapter.actualizarProducto(this.productoMapper.mapRequestFrom(parametros));
  }

  /**
   * {@inheritDoc IProductoRepository.eliminarProducto}
   */
  public eliminarProducto(id: string): Observable<void> {
    return this.iProductoAdapter.eliminarProducto(id);
  }

  /**
   * {@inheritDoc IProductoRepository.verificarProducto}
   */
  public verificarProducto(id: string): Observable<boolean> {
    return this.iProductoAdapter.verificarProducto(id);
  }
}
