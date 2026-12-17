import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Category } from '../../core/interfaces/category';
import { Product } from '../../core/interfaces/product';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { Pagination } from '../../shared/pagination/pagination';
import { ProductCard } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-products',
  imports: [CommonModule, FormsModule, ProductCard, Pagination, LoadingSpinner],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {

  constructor(private _productService: ProductService, private _categoryService: CategoryService, private _activatedRoute: ActivatedRoute) { }

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  totalResults = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);

  search = '';
  selectedCategory = '';
  selectedSubcategory = '';
  subcategories() {
    const cat: any = this.categories().find(c => c.slug === this.selectedCategory);
    return (cat?.subcategories || []) as { _id: string; name: string }[];
  }
  minPrice: number | null = null;
  maxPrice: number | null = null;
  inStockOnly = false;
  newArrivalOnly = false;
  sortBy = 'createdAt';
  sortOrder = 'desc';
  limit = 12;

  private searchTimeout: any;

  ngOnInit() {
    this._categoryService.getAll().subscribe(res => this.categories.set(res.data.categories));
    this._activatedRoute.queryParams.subscribe(params => {
      this.selectedCategory = params['category'] || '';
      this.newArrivalOnly = params['isNewArrival'] === 'true';
      this.sortBy = params['sort'] || 'createdAt';
      this.sortOrder = params['order'] || 'desc';
      this.loadProducts();
    });
  }

  onSearchChange(val: string) {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.applyFilters(), 500);
  }

  applyFilters() {
    this.currentPage.set(1);
    this.loadProducts();
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  clearFilters() {
    this.search = '';
    this.selectedCategory = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.inStockOnly = false;
    this.newArrivalOnly = false;
    this.sortBy = 'createdAt';
    this.sortOrder = 'desc';
    this.applyFilters();
  }

  loadProducts() {
    this.loading.set(true);
    const filters: any = {
      page: this.currentPage(),
      limit: this.limit,
      sort: this.sortBy,
      order: this.sortOrder,
    };
    if (this.search) filters.search = this.search;
    if (this.selectedCategory) filters.category = this.selectedCategory;
    if (this.selectedSubcategory && this.subcategories().some(s => s._id === this.selectedSubcategory)) filters.subcategory = this.selectedSubcategory;
    if (this.minPrice) filters.minPrice = this.minPrice;
    if (this.maxPrice) filters.maxPrice = this.maxPrice;
    if (this.inStockOnly) filters.inStock = true;
    if (this.newArrivalOnly) filters.isNewArrival = true;

    this._productService.getAll(filters).subscribe({
      next: res => {
        this.products.set(res.data.products);
        this.totalResults.set(res.totalResults);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
