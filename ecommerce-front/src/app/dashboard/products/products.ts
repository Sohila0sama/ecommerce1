import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Category, Subcategory } from '../../core/interfaces/category';
import { Product } from '../../core/interfaces/product';
import { SubcategoriesService } from '../../core/services/subcategories.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { Pagination } from '../../shared/pagination/pagination';
import { StockBadge } from '../../shared/stock-badge/stock-badge';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-products',
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ConfirmModal, LoadingSpinner, Pagination, StockBadge],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {

  constructor(private _productService: ProductService, private _categoryService: CategoryService, private _subcategoriesService: SubcategoriesService, private toast: ToastService) { }

  private fb = inject(FormBuilder);
  uploadsUrl = environment.uploadsUrl;

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  subcategories = signal<Subcategory[]>([]);
  loading = signal(true);
  saving = signal(false);
  formOpen = signal(false);
  editing = signal(false);
  showDeleted = signal(false);
  deleteModalOpen = signal(false);
  permDeleteModalOpen = signal(false);
  selectedProduct = signal<Product | null>(null);
  currentPage = signal(1);
  totalPages = signal(1);
  totalResults = signal(0);
  searchQ = '';
  filterCategory = '';
  filterStock = '';
  private searchTimeout: any;
  private imageFile: File | null = null;

  productForm = this.fb.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
    stock: [null as number | null, [Validators.required, Validators.min(0)]],
    category: ['', Validators.required],
    subcategory: [''],
    isNewArrival: [false],
    isBestSeller: [false],
    isAvailable: [true],
    season: ['all'],
  });

  ngOnInit() {
    this._categoryService.getAll().subscribe(res => this.categories.set(res.data.categories));
    this.load();
  }

  load() {
    this.loading.set(true);
    if (this.showDeleted()) {
      this._productService.getDeleted().subscribe({
        next: res => { this.products.set(res.data.products); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
      return;
    }
    const f: any = { page: this.currentPage(), limit: 10, manage: true };
    if (this.searchQ) f.search = this.searchQ;
    if (this.filterCategory) f.category = this.filterCategory;
    if (this.filterStock === 'true') f.inStock = true;
    if (this.filterStock === 'out') { f.maxStock = 0; }

    this._productService.getAll(f).subscribe({
      next: res => {
        this.products.set(res.data.products);
        this.totalResults.set(res.totalResults);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.load(), 500);
  }

  toggleDeleted() {
    this.showDeleted.update(v => !v);
    this.currentPage.set(1);
    this.load();
  }

  onPageChange(p: number) { this.currentPage.set(p); this.load(); }

  onCategoryChange() {
    const catId = this.productForm.get('category')?.value;
    if (catId) this._subcategoriesService.getAll(catId).subscribe(res => this.subcategories.set(res.data.subcategories));
    else this.subcategories.set([]);
  }

  onImageChange(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files?.length) this.imageFile = input.files[0];
  }

  openForm(product?: Product) {
    this.editing.set(!!product);
    this.selectedProduct.set(product || null);
    if (product) {
      const catId = typeof product.category === 'object' ? (product.category as any)._id : product.category;
      const subId = typeof product.subcategory === 'object' ? (product.subcategory as any)?._id : product.subcategory;
      if (catId) this._subcategoriesService.getAll(catId).subscribe(res => this.subcategories.set(res.data.subcategories));
      this.productForm.patchValue({
        name: product.name, description: product.description,
        price: product.price, stock: product.stock,
        category: catId || '', subcategory: subId || '',
        isNewArrival: product.isNewArrival, isBestSeller: !!product.isBestSeller, isAvailable: product.isAvailable !== false, season: product.season || 'all',
      });
    } else {
      this.productForm.reset({ isAvailable: true, season: 'all' });
    }
    this.imageFile = null;
    this.formOpen.set(true);
  }

  closeForm() { this.formOpen.set(false); this.productForm.reset(); this.imageFile = null; }

  isInvalid(f: string) { const c = this.productForm.get(f); return !!(c?.invalid && c.touched); }

  saveProduct() {
    if (this.productForm.invalid) { this.productForm.markAllAsTouched(); return; }
    this.saving.set(true);
    const v = this.productForm.value;
    const fd = new FormData();
    fd.append('name', v.name!);
    fd.append('description', v.description!);
    fd.append('price', String(v.price));
    fd.append('stock', String(v.stock));
    fd.append('category', v.category!);
    if (v.subcategory) fd.append('subcategory', v.subcategory);
    fd.append('isNewArrival', String(v.isNewArrival));
    fd.append('isBestSeller', String(!!v.isBestSeller));
    fd.append('isAvailable', String(!!v.isAvailable));
    fd.append('season', v.season || 'all');
    if (this.imageFile) fd.append('image', this.imageFile);

    const obs = this.editing()
      ? this._productService.update(this.selectedProduct()!._id, fd)
      : this._productService.create(fd);

    obs.subscribe({
      next: () => {
        this.toast.show(this.editing() ? 'Product updated!' : 'Product created!', 'success');
        this.saving.set(false);
        this.closeForm();
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(p: Product) { this.selectedProduct.set(p); this.deleteModalOpen.set(true); }
  confirmPermanentDelete(p: Product) { this.selectedProduct.set(p); this.permDeleteModalOpen.set(true); }

  deleteProduct() {
    this.deleteModalOpen.set(false);
    this._productService.softDelete(this.selectedProduct()!._id).subscribe({
      next: () => { this.toast.show('Product deleted', 'info'); this.load(); },
    });
  }

  restoreProduct(id: string) {
    this._productService.restore(id).subscribe({
      next: () => { this.toast.show('Product restored', 'success'); this.load(); },
    });
  }

  permanentDeleteProduct() {
    this.permDeleteModalOpen.set(false);
    this._productService.permanentDelete(this.selectedProduct()!._id).subscribe({
      next: () => { this.toast.show('Product permanently deleted', 'warning'); this.load(); },
    });
  }

  getCategoryName(cat: any): string {
    return typeof cat === 'object' ? cat?.name || '—' : '—';
  }
}
