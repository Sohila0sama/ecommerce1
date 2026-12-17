import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PageContent } from '../interfaces/page-content';
import { ApiResponse } from '../interfaces/pagination';

@Injectable({
  providedIn: 'root',
})
export class PageContentService {
  private apiUrl = `${environment.apiUrl}/pages`;

  constructor(private _httpClient: HttpClient) { }

  getPage(page: string) { return this._httpClient.get<ApiResponse<{ content: PageContent }>>(`${this.apiUrl}/${page}`); }

  getAllPages() { return this._httpClient.get<ApiResponse<{ pages: PageContent[] }>>(`${this.apiUrl}`); }

  updatePage(page: string, content: Record<string, any>) {
    return this._httpClient.patch<ApiResponse<{ content: PageContent }>>(`${this.apiUrl}/${page}`, { content });
  }
}
