import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Category } from '../interfaces/category';
import { ApiResponse } from '../interfaces/pagination';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/categories`;

  constructor(private _httpClient: HttpClient) { }

  getAll() { return this._httpClient.get<ApiResponse<{ categories: Category[] }>>(`${this.apiUrl}`); }

  getById(id: string) { return this._httpClient.get<ApiResponse<{ category: Category }>>(`${this.apiUrl}/${id}`); }

  getDeleted() { return this._httpClient.get<ApiResponse<{ categories: Category[] }>>(`${this.apiUrl}/deleted`); }

  create(fd: FormData) { return this._httpClient.post<ApiResponse<{ category: Category }>>(`${this.apiUrl}`, fd); }

  update(id: string, fd: FormData) { return this._httpClient.patch<ApiResponse<{ category: Category }>>(`${this.apiUrl}/${id}`, fd); }

  softDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`); }

  restore(id: string) { return this._httpClient.patch<ApiResponse<{ category: Category }>>(`${this.apiUrl}/${id}/restore`, {}); }

  permanentDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}/permanent`); }
}
