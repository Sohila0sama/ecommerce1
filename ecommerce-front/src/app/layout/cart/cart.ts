import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  constructor(public _cartService: CartService, private _toastService: ToastService) { }
  uploadsUrl = environment.uploadsUrl;

  removeItem(id: string) {
    this._cartService.removeItem(id).subscribe({ next: () => this._toastService.show('Item removed', 'info') });
  }

  updateQty(id: string, qty: number) {
    if (qty < 1) return;
    this._cartService.updateItem(id, qty).subscribe();
  }

  clearCart() {
    this._cartService.clearCart().subscribe({ next: () => this._toastService.show('Cart cleared', 'info') });
  }
}
