import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { DashboardStats } from '../interfaces/dashboard-stats';
import { Order, CreateOrderDto } from '../interfaces/order';
import { ApiResponse } from '../interfaces/pagination';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private apiUrl = `${environment.apiUrl}/orders`;

  constructor(private _httpClient: HttpClient) { }

  getAll(filters: any = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this._httpClient.get<any>(`${this.apiUrl}`, { params });
  }

  getById(id: string) { return this._httpClient.get<ApiResponse<{ order: Order }>>(`${this.apiUrl}/${id}`); }

  getMyOrders() { return this._httpClient.get<ApiResponse<{ orders: Order[] }>>(`${this.apiUrl}/my-orders`); }

  getStats() { return this._httpClient.get<ApiResponse<DashboardStats>>(`${this.apiUrl}/stats`); }

  getReports(startDate: string, endDate: string, status?: string) {
    let params = new HttpParams().set('startDate', startDate).set('endDate', endDate);
    if (status) params = params.set('status', status);
    return this._httpClient.get<any>(`${this.apiUrl}/reports`, { params });
  }

  createOrder(dto: CreateOrderDto) { return this._httpClient.post<ApiResponse<{ order: Order }>>(`${this.apiUrl}`, dto); }

  updateStatus(id: string, status: string, note?: string) {
    return this._httpClient.patch<ApiResponse<{ order: Order }>>(`${this.apiUrl}/${id}/status`, { status, note });
  }

  softDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`); }

  restore(id: string) { return this._httpClient.patch<ApiResponse<{ order: Order }>>(`${this.apiUrl}/${id}/restore`, {}); }

  permanentDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}/permanent`); }
}
