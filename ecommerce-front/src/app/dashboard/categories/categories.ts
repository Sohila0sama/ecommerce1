import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Category } from '../../core/interfaces/category';
import { CategoryService } from '../../core/services/category.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';

@Component({
  selector: 'app-categories',
  imports: [CommonModule, ReactiveFormsModule, ConfirmModal, LoadingSpinner],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories implements OnInit {

  constructor(private _categoryService: CategoryService, private toast: ToastService) { }

  fb = inject(FormBuilder);
  uploadsUrl = environment.uploadsUrl;

  categories = signal<Category[]>([]);
  loading = signal(true);
  saving = signal(false);
  formOpen = signal(false);
  editing = signal(false);
  showDeleted = signal(false);
  deleteModalOpen = signal(false);
  permDeleteModalOpen = signal(false);
  selected = signal<Category | null>(null);
  private imageFile: File | null = null;

  form = this.fb.group({ name: ['', Validators.required] });
  isInvalid(f: string) { const c = this.form.get(f); return !!(c?.invalid && c.touched); }

  ngOnInit(): void { this.load(); }

  load() {
    this.loading.set(true);
    const obs = this.showDeleted() ? this._categoryService.getDeleted() : this._categoryService.getAll();
    obs.subscribe({
      next: (res: any) => {
        this.categories.set(this.showDeleted() ? res.data.categories : res.data.categories);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  toggleDeleted() { this.showDeleted.update(v => !v); this.load(); }

  onFile(e: Event) { const i = e.target as HTMLInputElement; if (i.files?.length) this.imageFile = i.files[0]; }

  openForm(cat?: Category) { this.editing.set(!!cat); this.selected.set(cat || null); this.form.patchValue({ name: cat?.name || '' }); this.imageFile = null; this.formOpen.set(true); }

  closeForm() { this.formOpen.set(false); this.form.reset(); this.imageFile = null; }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const fd = new FormData();
    fd.append('name', this.form.value.name!);
    if (this.imageFile) fd.append('image', this.imageFile);
    const obs = this.editing() ? this._categoryService.update(this.selected()!._id, fd) : this._categoryService.create(fd);
    obs.subscribe({ next: () => { this.toast.show(this.editing() ? 'Category updated!' : 'Category created!', 'success'); this.saving.set(false); this.closeForm(); this.load(); }, error: () => this.saving.set(false) });
  }

  confirmDelete(c: Category) { this.selected.set(c); this.deleteModalOpen.set(true); }

  confirmPermDelete(c: Category) { this.selected.set(c); this.permDeleteModalOpen.set(true); }

  doDelete() { this.deleteModalOpen.set(false); this._categoryService.softDelete(this.selected()!._id).subscribe({ next: () => { this.toast.show('Category deleted', 'info'); this.load(); } }); }

  restore(id: string) { this._categoryService.restore(id).subscribe({ next: () => { this.toast.show('Category restored', 'success'); this.load(); } }); }

  doPermDelete() { this.permDeleteModalOpen.set(false); this._categoryService.permanentDelete(this.selected()!._id).subscribe({ next: () => { this.toast.show('Permanently deleted', 'warning'); this.load(); } }); }
}
