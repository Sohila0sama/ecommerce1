import { HttpClient } from '@angular/common/http';
import { computed, Injectable, signal } from '@angular/core';
import { switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cart, AddToCartDto } from '../interfaces/cart';
import { ApiResponse } from '../interfaces/pagination';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private apiUrl = `${environment.apiUrl}/cart`;

  constructor(private _httpClient: HttpClient) { }


  private _cart = signal<Cart>({ items: [], totalPrice: 0 });
  cart = this._cart.asReadonly();
  itemCount = computed(() => this._cart().items.reduce((s, i) => s + i.quantity, 0));

  private readonly key = 'guestCart';
  private get loggedIn() { return !!localStorage.getItem('token'); }

  private readGuest(): { productId: string; quantity: number; price: number }[] {
    try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch { return []; }
  }

  private writeGuest(items: { productId: string; quantity: number; price: number }[]) {
    localStorage.setItem(this.key, JSON.stringify(items));
  }

  private set = (res: ApiResponse<{ cart: Cart }>) => this._cart.set(res.data.cart);

  private preview() {
    return this._httpClient.post<ApiResponse<{ cart: Cart }>>(`${this.apiUrl}/preview`, { items: this.readGuest() }).pipe(tap(this.set));
  }

  loadCart() {
    if (!this.loggedIn) return this.preview();
    return this._httpClient.get<ApiResponse<{ cart: Cart }>>(this.apiUrl).pipe(tap(this.set));
  }

  addItem(dto: AddToCartDto) {
    if (this.loggedIn) return this._httpClient.post<ApiResponse<{ cart: Cart }>>(this.apiUrl, dto).pipe(tap(this.set));
    return this._httpClient.get<any>(`${environment.apiUrl}/products/${dto.productId}`).pipe(
      switchMap(res => {
        const product = res.data.product;
        const items = this.readGuest();
        const item = items.find(i => i.productId === dto.productId);
        const quantity = Math.min(product.stock, (item?.quantity || 0) + dto.quantity);
        if (item) item.quantity = quantity;
        else items.push({ productId: dto.productId, quantity, price: product.price });
        this.writeGuest(items);
        return this.preview();
      })
    );
  }

  updateItem(itemId: string, quantity: number) {
    if (this.loggedIn) return this._httpClient.patch<ApiResponse<{ cart: Cart }>>(`${this.apiUrl}/items/${itemId}`, { quantity }).pipe(tap(this.set));
    this.writeGuest(this.readGuest().map(i => i.productId === itemId ? { ...i, quantity } : i));
    return this.preview();
  }

  removeItem(itemId: string) {
    if (this.loggedIn) return this._httpClient.delete<ApiResponse<{ cart: Cart }>>(`${this.apiUrl}/items/${itemId}`).pipe(tap(this.set));
    this.writeGuest(this.readGuest().filter(i => i.productId !== itemId));
    return this.preview();
  }

  clearCart() {
    if (!this.loggedIn) { this.writeGuest([]); return this.preview(); }
    return this._httpClient.delete<ApiResponse<any>>(this.apiUrl).pipe(tap(() => this.reset()));
  }

  reset() { this._cart.set({ items: [], totalPrice: 0 }); }

  mergeCart() {
    return this._httpClient.post<ApiResponse<{ cart: Cart }>>(`${this.apiUrl}/merge`, { items: this.readGuest() }).pipe(
      tap(res => { this.set(res); localStorage.removeItem(this.key); })
    );
  }
}
