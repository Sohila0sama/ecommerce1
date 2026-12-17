import { Component, inject, signal } from '@angular/core';
import { Product } from '../../core/interfaces/product';
import { PageContentService } from '../../core/services/page-content.service';
import { ProductService } from '../../core/services/product.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { ProductCard } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CommonModule, ProductCard, LoadingSpinner],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

  constructor(private _productService: ProductService, private _pageContentService: PageContentService) { }

  newArrivals = signal<Product[]>([]);
  bestSellers = signal<Product[]>([]);
  loadingNew = signal(true);
  loadingBest = signal(true);
  heroTitle = signal('Style That Speaks Youth');
  heroSubtitle = signal('Discover the latest youth fashion trends. Quality clothes that define your generation.');

  features = [
    { icon: '🚚', title: 'Cash on Delivery', desc: 'Pay when you receive' },
    { icon: '👕', title: 'Quality Fabrics', desc: 'Premium materials only' },
    { icon: '🔄', title: 'Easy Returns', desc: 'Hassle-free returns' },
    { icon: '📦', title: 'Fast Shipping', desc: 'Delivered to your door' },
  ];

  ngOnInit() {
    this._productService.getNewArrivals().subscribe({
      next: res => { this.newArrivals.set(res.data.products); this.loadingNew.set(false); },
      error: () => this.loadingNew.set(false),
    });
    this._productService.getBestSellers().subscribe({
      next: res => { this.bestSellers.set(res.data.products); this.loadingBest.set(false); },
      error: () => this.loadingBest.set(false),
    });
    this._pageContentService.getPage('home').subscribe({
      next: res => {
        const c = res.data.content.content;
        if (c?.['heroTitle']) this.heroTitle.set(c['heroTitle']);
        if (c?.['heroSubtitle']) this.heroSubtitle.set(c['heroSubtitle']);
      },
    });
  }
}
