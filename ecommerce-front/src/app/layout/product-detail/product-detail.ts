
import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Product } from '../../core/interfaces/product';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { StockBadge } from '../../shared/stock-badge/stock-badge';
import { ProductService } from '../../core/services/product.service';

type CategoryReference = string | { name?: string };

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule, FormsModule, RouterLink, StockBadge, LoadingSpinner],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
})
export class ProductDetail {
  uploadsUrl = environment.uploadsUrl;

  constructor(
    private _productService: ProductService,
    private _cartService: CartService,
    private _toastService: ToastService,
    private _activatedRoute: ActivatedRoute
  ) {}

  product = signal<Product | null>(null);
  loading = signal(true);
  adding = signal(false);

  qty = 1;
  selectedSize = '';
  selectedColor = '';

  ngOnInit() {
    const slug = this._activatedRoute.snapshot.paramMap.get('slug')!;

    this._productService.getBySlug(slug).subscribe({
      next: (res) => {
        this.product.set(res.data.product);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  addToCart() {
    this.adding.set(true);

    this._cartService
      .addItem({
        productId: this.product()!._id,
        quantity: this.qty,
      })
      .subscribe({
        next: () => {
          this._toastService.show('Added to cart!', 'success');
          this.adding.set(false);
        },
        error: () => this.adding.set(false),
      });
  }

  isCategoryObject(cat: CategoryReference): boolean {
    return typeof cat === 'object' && cat !== null;
  }

  getCategoryName(cat: CategoryReference | null | undefined): string {
    return typeof cat === 'object' && cat !== null ? cat.name || '' : '';
  }
}
