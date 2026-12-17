import { Injectable } from '@angular/core';
import { ApiResponse } from '../interfaces/pagination';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Testimonial, TestimonialStatus } from '../interfaces/testimonial';

@Injectable({
  providedIn: 'root',
})
export class TestimonialService {
  private apiUrl = `${environment.apiUrl}/testimonials`;

  constructor(private _httpClient: HttpClient) { }

  getAll(status?: string) {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this._httpClient.get<ApiResponse<{ testimonials: Testimonial[] }>>(`${this.apiUrl}`, { params });
  }

  getApproved() { return this._httpClient.get<ApiResponse<{ testimonials: Testimonial[] }>>(`${this.apiUrl}/approved`); }

  getDeleted() { return this._httpClient.get<ApiResponse<{ testimonials: Testimonial[] }>>(`${this.apiUrl}/deleted`); }

  create(data: { message: string; rating: number; guestName?: string }) {
    return this._httpClient.post<ApiResponse<{ testimonial: Testimonial }>>(`${this.apiUrl}`, data);
  }

  updateStatus(id: string, status: TestimonialStatus) {
    return this._httpClient.patch<ApiResponse<{ testimonial: Testimonial }>>(`${this.apiUrl}/${id}/status`, { status });
  }

  softDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`); }

  restore(id: string) { return this._httpClient.patch<ApiResponse<{ testimonial: Testimonial }>>(`${this.apiUrl}/${id}/restore`, {}); }

  permanentDelete(id: string) { return this._httpClient.delete<ApiResponse<any>>(`${this.apiUrl}/${id}/permanent`); }
}
