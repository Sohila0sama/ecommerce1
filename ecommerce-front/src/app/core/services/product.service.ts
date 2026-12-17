import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../interfaces/pagination';
import { ProductFilters, Product } from '../interfaces/product';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private apiUrl = `${environment.apiUrl}/products`;

  constructor(private _httpClient: HttpClient) { }

  getAll(filters: ProductFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this._httpClient.get<any>(`${this.apiUrl}`, { params });
  }

  getById(id: string) {
    return this._httpClient.get<ApiResponse<{ product: Product }>>(`${this.apiUrl}/${id}`);
  }

  getBySlug(slug: string) {
    return this._httpClient.get<ApiResponse<{ product: Product }>>(`${this.apiUrl}/slug/${slug}`);
  }

  getNewArrivals() {
    return this._httpClient.get<ApiResponse<{ products: Product[] }>>(`${this.apiUrl}/new-arrivals`);
  }

  getBestSellers() {
    return this._httpClient.get<ApiResponse<{ products: Product[] }>>(`${this.apiUrl}/best-sellers`);
  }

  getOutOfStock() {
    return this._httpClient.get<ApiResponse<{ products: Product[] }>>(`${this.apiUrl}/out-of-stock`);
  }

  getDeleted() {
    return this._httpClient.get<ApiResponse<{ products: Product[] }>>(`${this.apiUrl}/deleted`);
  }

  create(formData: FormData) {
    return this._httpClient.post<ApiResponse<{ product: Product }>>(`${this.apiUrl}`, formData);
  }

  update(id: string, formData: FormData) {
    return this._httpClient.patch<ApiResponse<{ product: Product }>>(`${this.apiUrl}/${id}`, formData);
  }

  softDelete(id: string) {
    return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`);
  }

  restore(id: string) {
    return this._httpClient.patch<ApiResponse<{ product: Product }>>(`${this.apiUrl}/${id}/restore`, {});
  }

  permanentDelete(id: string) {
    return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}/permanent`);
  }
}
