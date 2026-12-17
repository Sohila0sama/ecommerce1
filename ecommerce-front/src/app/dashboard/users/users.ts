import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { User } from '../../core/interfaces/user';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { Pagination } from '../../shared/pagination/pagination';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-users',
  imports: [CommonModule, FormsModule, ConfirmModal, LoadingSpinner, Pagination],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users {

  constructor(private _userService: UserService, private toast: ToastService) { }

  users = signal<User[]>([]);
  loading = signal(true);
  showDeleted = signal(false);
  currentPage = signal(1);
  totalPages = signal(1);
  totalResults = signal(0);
  selectedUser = signal<User | null>(null);
  blockModalOpen = signal(false);
  deleteModalOpen = signal(false);
  permDeleteModalOpen = signal(false);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    if (this.showDeleted()) {
      this._userService.getDeleted().subscribe({
        next: res => { this.users.set(res.data.users); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
      return;
    }
    this._userService.getAll(this.currentPage(), 10).subscribe({
      next: res => {
        this.users.set(res.data);
        this.totalResults.set(res.totalResults);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  toggleDeleted() { this.showDeleted.update(v => !v); this.load(); }
  onPageChange(p: number) { this.currentPage.set(p); this.load(); }

  confirmBlock(u: User) { this.selectedUser.set(u); this.blockModalOpen.set(true); }
  confirmSoftDelete(u: User) { this.selectedUser.set(u); this.deleteModalOpen.set(true); }
  confirmPermDelete(u: User) { this.selectedUser.set(u); this.permDeleteModalOpen.set(true); }

  doBlock() {
    this.blockModalOpen.set(false);
    this._userService.block(this.selectedUser()!._id).subscribe({
      next: () => { this.toast.show('User blocked', 'warning'); this.load(); },
    });
  }

  unblock(u: User) {
    this._userService.unblock(u._id).subscribe({
      next: () => { this.toast.show('User unblocked', 'success'); this.load(); },
    });
  }

  doSoftDelete() {
    this.deleteModalOpen.set(false);
    this._userService.softDelete(this.selectedUser()!._id).subscribe({
      next: () => { this.toast.show('User deleted', 'info'); this.load(); },
    });
  }

  restore(id: string) {
    this._userService.restore(id).subscribe({
      next: () => { this.toast.show('User restored', 'success'); this.load(); },
    });
  }

  doPermDelete() {
    this.permDeleteModalOpen.set(false);
    this._userService.permanentDelete(this.selectedUser()!._id).subscribe({
      next: () => { this.toast.show('User permanently deleted', 'warning'); this.load(); },
    });
  }
}
