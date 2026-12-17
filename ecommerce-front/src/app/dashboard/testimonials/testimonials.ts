import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Testimonial, TestimonialStatus } from '../../core/interfaces/testimonial';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { RatingStars } from '../../shared/rating-stars/rating-stars';
import { TestimonialService } from '../../core/services/testimonial.service';


@Component({
  selector: 'app-testimonials',
  imports: [CommonModule,
    FormsModule,
    RatingStars,
    LoadingSpinner,
    ConfirmModal,],
  templateUrl: './testimonials.html',
  styleUrl: './testimonials.css',
})
export class Testimonials {
  private svc = inject(TestimonialService);
  private toast = inject(ToastService);

  // ── State ────────────────────────────────────────────────────────
  allTestimonials = signal<Testimonial[]>([]);
  loading = signal(true);
  showDeleted = signal(false);
  updatingId = signal<string | null>(null);
  bulkApproving = signal(false);
  expandedId = signal<string | null>(null);

  // Filters
  filterStatus = '';
  searchQuery = '';
  ratingFilter = '';
  sortOrder = 'newest';

  // Modals
  selectedT = signal<Testimonial | null>(null);
  deleteModalOpen = signal(false);
  permDeleteModalOpen = signal(false);

  // ── Computed ─────────────────────────────────────────────────────
  pendingCount = computed(() => this.allTestimonials().filter(t => t.status === 'pending').length);
  deletedCount = computed(() => 0); // shown only when we know there are some

  statusStats = computed(() => [
    { status: '', label: 'All', count: this.allTestimonials().length, dotClass: 'bg-gray-400', activeClass: 'border-gray-300 bg-gray-100 text-gray-700' },
    { status: 'pending', label: 'Pending', count: this.allTestimonials().filter(t => t.status === 'pending').length, dotClass: 'bg-yellow-400', activeClass: 'border-yellow-300 bg-yellow-50 text-yellow-700' },
    { status: 'approved', label: 'Approved', count: this.allTestimonials().filter(t => t.status === 'approved').length, dotClass: 'bg-green-400', activeClass: 'border-green-300 bg-green-50 text-green-700' },
    { status: 'ignored', label: 'Ignored', count: this.allTestimonials().filter(t => t.status === 'ignored').length, dotClass: 'bg-gray-300', activeClass: 'border-gray-300 bg-gray-100 text-gray-600' },
  ]);

  filtered = computed(() => {
    let list = this.allTestimonials();

    // Status filter
    if (this.filterStatus) list = list.filter(t => t.status === this.filterStatus);

    // Rating filter
    if (this.ratingFilter) list = list.filter(t => t.rating === +this.ratingFilter);

    // Search (message or author name)
    const q = this.searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(t =>
        t.message.toLowerCase().includes(q) ||
        this.getAuthor(t).toLowerCase().includes(q)
      );
    }

    // Sort
    return [...list].sort((a, b) => {
      switch (this.sortOrder) {
        case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'highest': return b.rating - a.rating;
        case 'lowest': return a.rating - b.rating;
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  });

  // ── Style maps ───────────────────────────────────────────────────
  statusBadgeClass: Record<string, string> = {
    pending: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
    approved: 'bg-green-50  text-green-700  border border-green-200',
    ignored: 'bg-gray-100  text-gray-500   border border-gray-200',
  };

  statusDotClass: Record<string, string> = {
    pending: 'bg-yellow-400',
    approved: 'bg-green-400',
    ignored: 'bg-gray-300',
  };

  private avatarPalette = [
    'bg-indigo-100 text-indigo-700',
    'bg-purple-100 text-purple-700',
    'bg-blue-100   text-blue-700',
    'bg-teal-100   text-teal-700',
    'bg-orange-100 text-orange-700',
    'bg-pink-100   text-pink-700',
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const obs = this.showDeleted() ? this.svc.getDeleted() : this.svc.getAll();
    obs.subscribe({
      next: res => { this.allTestimonials.set(res.data.testimonials); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  getAuthor(t: Testimonial): string {
    if (t.user && typeof t.user === 'object') return (t.user as any).name ?? 'Unknown';
    return t.guestName ?? 'Guest';
  }

  avatarClass(t: Testimonial): string {
    const seed = this.getAuthor(t).charCodeAt(0) % this.avatarPalette.length;
    return this.avatarPalette[seed];
  }

  setFilter(status: string) {
    this.filterStatus = status;
  }

  clearFilters() {
    this.searchQuery = '';
    this.ratingFilter = '';
    this.filterStatus = '';
    this.sortOrder = 'newest';
  }


  updateStatus(t: Testimonial, status: TestimonialStatus) {
    this.updatingId.set(t._id);
    this.svc.updateStatus(t._id, status).subscribe({
      next: res => {
        // Update in-place without a full reload
        this.allTestimonials.update(list =>
          list.map(item => item._id === t._id ? res.data.testimonial : item)
        );
        this.toast.show(`Testimonial ${status}`, 'success');
        this.updatingId.set(null);
      },
      error: () => this.updatingId.set(null),
    });
  }

  approveAll() {
    const pending = this.allTestimonials().filter(t => t.status === 'pending');
    if (!pending.length) return;
    this.bulkApproving.set(true);

    let done = 0;
    for (const t of pending) {
      this.svc.updateStatus(t._id, 'approved').subscribe({
        next: res => {
          this.allTestimonials.update(list =>
            list.map(item => item._id === t._id ? res.data.testimonial : item)
          );
          if (++done === pending.length) {
            this.bulkApproving.set(false);
            this.toast.show(`${pending.length} testimonials approved`, 'success');
          }
        },
        error: () => {
          if (++done === pending.length) this.bulkApproving.set(false);
        },
      });
    }
  }

  openDeleteModal(t: Testimonial) { this.selectedT.set(t); this.deleteModalOpen.set(true); }
  openPermDeleteModal(t: Testimonial) { this.selectedT.set(t); this.permDeleteModalOpen.set(true); }

  doSoftDelete() {
    this.deleteModalOpen.set(false);
    const t = this.selectedT()!;
    this.svc.softDelete(t._id).subscribe({
      next: () => {
        this.allTestimonials.update(list => list.filter(item => item._id !== t._id));
        this.toast.show('Testimonial deleted', 'info');
      },
    });
  }

  restore(id: string) {
    this.updatingId.set(id);
    this.svc.restore(id).subscribe({
      next: () => {
        this.allTestimonials.update(list => list.filter(item => item._id !== id));
        this.toast.show('Testimonial restored', 'success');
        this.updatingId.set(null);
      },
      error: () => this.updatingId.set(null),
    });
  }

  doPermDelete() {
    this.permDeleteModalOpen.set(false);
    const t = this.selectedT()!;
    this.svc.permanentDelete(t._id).subscribe({
      next: () => {
        this.allTestimonials.update(list => list.filter(item => item._id !== t._id));
        this.toast.show('Permanently deleted', 'warning');
      },
    });
  }

}
