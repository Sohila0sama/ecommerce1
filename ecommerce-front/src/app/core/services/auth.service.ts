import { HttpClient } from '@angular/common/http';
import { computed, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, RegisterDto, AuthResponse, LoginDto } from '../interfaces/user';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private _httpClient: HttpClient, private _router: Router) { }

  private _currentUser = signal<User | null>(this.getUserFromStorage());
  private _token = signal<string | null>(localStorage.getItem('token'));

  currentUser = this._currentUser.asReadonly();
  token = this._token.asReadonly();
  isLoggedIn = computed(() => !!this._token());
  isAdmin = computed(() => this._currentUser()?.role === 'admin');
  isCustomer = computed(() => this._currentUser()?.role === 'customer');

  private getUserFromStorage(): User | null {
    const raw = localStorage.getItem('user');
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  }

  register(dto: RegisterDto) {
    return this._httpClient.post<AuthResponse>(`${this.apiUrl}/register`, dto).pipe(
      tap(res => this.saveSession(res))
    );
  }

  login(dto: LoginDto) {
    return this._httpClient.post<AuthResponse>(`${this.apiUrl}/login`, dto).pipe(
      tap(res => this.saveSession(res))
    );
  }

  getMe() {
    return this._httpClient.get<{ status: string; data: { user: User } }>(`${this.apiUrl}/me`).pipe(
      tap(res => {
        this._currentUser.set(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      })
    );
  }

  updateMe(data: Partial<User>) {
    return this._httpClient.patch<{ status: string; data: { user: User } }>(`${this.apiUrl}/me`, data).pipe(
      tap(res => {
        this._currentUser.set(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      })
    );
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this._httpClient.patch<{ status: string; token: string }>(`${this.apiUrl}/change-password`, {
      currentPassword, newPassword
    }).pipe(
      tap(res => {
        this._token.set(res.token);
        localStorage.setItem('token', res.token);
      })
    );
  }

  logout() {
    this._currentUser.set(null);
    this._token.set(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this._router.navigate(['/']);
  }

  private saveSession(res: AuthResponse) {
    this._token.set(res.token);
    this._currentUser.set(res.data.user);
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
  }
}
