import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { IProductoAdapter } from '@application/adapters/contracts';
import { ENDPOINTS, ProductoEntity, ProductoRequestEntity } from '@domain';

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
   * {@inheritDoc IProductoAdapter.obtenerProductos}
   */
  public obtenerProductos(): Observable<ProductoEntity[]> {
    return this.http.get<ProductoEntity[]>(this.url);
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
    return this.http.put(this.url, parametros.body).pipe(map(() => undefined));
  }

  /**
   * Elimina un producto. El servicio responde texto plano, no JSON.
   *
   * @param id - Identificador del producto.
   * @returns Se completa al eliminarlo.
   */
  public eliminarProducto(id: string): Observable<void> {
    return this.http
      .delete(this.url, { params: { id }, responseType: 'text' })
      .pipe(map(() => undefined));
  }

  /**
   * {@inheritDoc IProductoAdapter.verificarProducto}
   */
  public verificarProducto(id: string): Observable<boolean> {
    const url = `${environment.apiUrl}${ENDPOINTS.verificacionProducto}`;
    return this.http.get<boolean>(url, { params: { id } });
  }
}
