import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../interfaces/pagination';
import { User } from '../interfaces/user';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private _httpClient: HttpClient) { }

  getAll(page = 1, limit = 10) {
    return this._httpClient.get<any>(`${this.apiUrl}?page=${page}&limit=${limit}`);
  }

  getById(id: string) { return this._httpClient.get<ApiResponse<{ user: User }>>(`${this.apiUrl}/${id}`); }

  getDeleted() { return this._httpClient.get<ApiResponse<{ users: User[] }>>(`${this.apiUrl}/deleted`); }

  update(id: string, data: Partial<User>) { return this._httpClient.patch<ApiResponse<{ user: User }>>(`${this.apiUrl}/${id}`, data); }

  block(id: string) { return this._httpClient.patch<ApiResponse<{ user: User }>>(`${this.apiUrl}/${id}/block`, {}); }

  unblock(id: string) { return this._httpClient.patch<ApiResponse<{ user: User }>>(`${this.apiUrl}/${id}/unblock`, {}); }

  softDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`); }

  restore(id: string) { return this._httpClient.patch<ApiResponse<{ user: User }>>(`${this.apiUrl}/${id}/restore`, {}); }

  permanentDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}/permanent`); }
}
