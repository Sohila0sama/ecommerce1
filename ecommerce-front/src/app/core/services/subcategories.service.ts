import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Subcategory } from '../interfaces/category';
import { ApiResponse } from '../interfaces/pagination';

@Injectable({
  providedIn: 'root',
})
export class SubcategoriesService {
  private apiUrl = `${environment.apiUrl}/subcategories`;

  constructor(private _httpClient: HttpClient) { }

  getAll(categoryId?: string) {
    let params = new HttpParams();
    if (categoryId) params = params.set('category', categoryId);
    return this._httpClient.get<ApiResponse<{ subcategories: Subcategory[] }>>(`${this.apiUrl}`, { params });
  }
  getById(id: string) { return this._httpClient.get<ApiResponse<{ subcategory: Subcategory }>>(`${this.apiUrl}/${id}`); }

  getDeleted() { return this._httpClient.get<ApiResponse<{ subcategories: Subcategory[] }>>(`${this.apiUrl}/deleted`); }

  create(fd: FormData) { return this._httpClient.post<ApiResponse<{ subcategory: Subcategory }>>(`${this.apiUrl}`, fd); }

  update(id: string, fd: FormData) { return this._httpClient.patch<ApiResponse<{ subcategory: Subcategory }>>(`${this.apiUrl}/${id}`, fd); }

  softDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`); }

  restore(id: string) { return this._httpClient.patch<ApiResponse<{ subcategory: Subcategory }>>(`${this.apiUrl}/${id}/restore`, {}); }

  permanentDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}/permanent`); }
}
