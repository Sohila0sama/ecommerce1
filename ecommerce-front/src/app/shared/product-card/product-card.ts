import { CommonModule } from '@angular/common';
import { Component, inject, Input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Product } from '../../core/interfaces/product';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, CommonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  @Input() product!: Product;
  private cartSvc = inject(CartService);
  private toast = inject(ToastService);
  uploadsUrl = environment.uploadsUrl;
  adding = signal(false);

  addToCart() {
    this.adding.set(true);
    this.cartSvc.addItem({ productId: this.product._id, quantity: 1 }).subscribe({
      next: () => { this.toast.show('Added to cart!', 'success'); this.adding.set(false); },
      error: (err) => {
        this.adding.set(false); console.log(err);
      },
    });
  }
}
