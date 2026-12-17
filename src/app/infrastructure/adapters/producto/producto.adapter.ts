import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { IProductoAdapter } from '@application/adapters/contracts';
import { ENDPOINTS, ListaProductosEntity, ProductoEntity, ProductoRequestEntity } from '@domain';

import { environment } from '../../../../environments/environment';

/**
 * Acceso HTTP a la API de productos.
 */
@Injectable()
export class ProductoAdapter implements IProductoAdapter {
  private readonly http = inject(HttpClient);
  /**
   * Dirección del servicio de productos.
   */
  private readonly url = `${environment.apiUrl}${ENDPOINTS.productos}`;

  /**
   * Dirección de un recurso seguida del identificador, codificado para usarlo en la ruta.
   *
   * @param base - Dirección del recurso.
   * @param id - Identificador del producto.
   * @returns La dirección completa.
   */
  private conId(base: string, id: string): string {
    return `${base}/${encodeURIComponent(id)}`;
  }

  /**
   * {@inheritDoc IProductoAdapter.obtenerProductos}
   */
  public obtenerProductos(): Observable<ProductoEntity[]> {
    return this.http.get<ListaProductosEntity>(this.url).pipe(map(({ data }) => data));
  }

  /**
   * {@inheritDoc IProductoAdapter.crearProducto}
   */
  public crearProducto(parametros: ProductoRequestEntity): Observable<void> {
    return this.http.post(this.url, parametros.body).pipe(map(() => undefined));
  }

  /**
   * {@inheritDoc IProductoAdapter.actualizarProducto}
   */
  public actualizarProducto(parametros: ProductoRequestEntity): Observable<void> {
    return this.http
      .put(this.conId(this.url, parametros.body.id), parametros.body)
      .pipe(map(() => undefined));
  }

  /**
   * {@inheritDoc IProductoAdapter.eliminarProducto}
   */
  public eliminarProducto(id: string): Observable<void> {
    return this.http.delete(this.conId(this.url, id)).pipe(map(() => undefined));
  }

  /**
   * {@inheritDoc IProductoAdapter.verificarProducto}
   */
  public verificarProducto(id: string): Observable<boolean> {
    const url = `${environment.apiUrl}${ENDPOINTS.verificacionProducto}`;
    return this.http.get<boolean>(this.conId(url, id));
  }
}
