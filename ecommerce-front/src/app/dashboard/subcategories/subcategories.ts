
import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Subcategory, Category } from '../../core/interfaces/category';
import { SubcategoriesService } from '../../core/services/subcategories.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { CategoryService } from '../../core/services/category.service';

type CategoryReference = string | Category;

interface SubcategoryResponse {
  data: {
    subcategories: Subcategory[];
  };
}

@Component({
  selector: 'app-subcategories',
  imports: [CommonModule, ReactiveFormsModule, ConfirmModal, LoadingSpinner],
  templateUrl: './subcategories.html',
  styleUrl: './subcategories.css',
})
export class Subcategories {
  constructor(
    private _categoryService: CategoryService,
    private _subcategoriesService: SubcategoriesService,
    private toast: ToastService
  ) {}

  private fb = inject(FormBuilder);

  subcategories = signal<Subcategory[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  formOpen = signal(false);
  editing = signal(false);
  showDeleted = signal(false);
  deleteModalOpen = signal(false);
  permDeleteModalOpen = signal(false);
  selected = signal<Subcategory | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    category: ['', Validators.required],
  });

  ngOnInit() {
    this._categoryService.getAll().subscribe((res) => {
      this.categories.set(res.data.categories);
    });

    this.load();
  }

  load() {
    this.loading.set(true);

    const request = this.showDeleted()
      ? this._subcategoriesService.getDeleted()
      : this._subcategoriesService.getAll();

    request.subscribe({
      next: (res: SubcategoryResponse) => {
        this.subcategories.set(res.data.subcategories);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  toggleDeleted() {
    this.showDeleted.update((value) => !value);
    this.load();
  }

  getCatName(category: CategoryReference | null | undefined): string {
    if (category && typeof category === 'object') {
      return category.name || '—';
    }

    return '—';
  }

  openForm(sub?: Subcategory) {
    this.editing.set(!!sub);
    this.selected.set(sub || null);

    let categoryId = '';

    if (sub) {
      categoryId =
        typeof sub.category === 'object'
          ? sub.category._id
          : sub.category;
    }

    this.form.patchValue({
      name: sub?.name || '',
      category: categoryId,
    });

    this.formOpen.set(true);
  }

  closeForm() {
    this.formOpen.set(false);
    this.form.reset();
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = new FormData();

    formData.append('name', this.form.value.name!);
    formData.append('category', this.form.value.category!);

    const request = this.editing()
      ? this._subcategoriesService.update(this.selected()!._id, formData)
      : this._subcategoriesService.create(formData);

    request.subscribe({
      next: () => {
        this.toast.show(
          this.editing() ? 'Updated!' : 'Created!',
          'success'
        );

        this.closeForm();
        this.load();
      },
    });
  }

  confirmDelete(subcategory: Subcategory) {
    this.selected.set(subcategory);
    this.deleteModalOpen.set(true);
  }

  confirmPermDelete(subcategory: Subcategory) {
    this.selected.set(subcategory);
    this.permDeleteModalOpen.set(true);
  }

  doDelete() {
    this.deleteModalOpen.set(false);

    this._subcategoriesService.softDelete(this.selected()!._id).subscribe({
      next: () => {
        this.toast.show('Deleted', 'info');
        this.load();
      },
    });
  }

  restore(id: string) {
    this._subcategoriesService.restore(id).subscribe({
      next: () => {
        this.toast.show('Restored', 'success');
        this.load();
      },
    });
  }

  doPermDelete() {
    this.permDeleteModalOpen.set(false);

    this._subcategoriesService
      .permanentDelete(this.selected()!._id)
      .subscribe({
        next: () => {
          this.toast.show('Permanently deleted', 'warning');
          this.load();
        },
      });
  }
}
