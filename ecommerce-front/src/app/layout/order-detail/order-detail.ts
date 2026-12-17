import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Order } from '../../core/interfaces/order';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { OrderStatusBadge } from '../../shared/order-status-badge/order-status-badge';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-order-detail',
  imports: [CommonModule, RouterLink, OrderStatusBadge, LoadingSpinner, ConfirmModal],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css',
})
export class OrderDetail {

  constructor(private _orderService: OrderService, private _toastService: ToastService, private _activatedRoute: ActivatedRoute) { }

  uploadsUrl = environment.uploadsUrl;

  order = signal<Order | null>(null);
  loading = signal(true);
  confirmOpen = signal(false);

  ngOnInit() {
    const id = this._activatedRoute.snapshot.paramMap.get('id')!;
    this._orderService.getById(id).subscribe({
      next: res => { this.order.set(res.data.order); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  cancelOrder() {
    this.confirmOpen.set(false);
    this._orderService.updateStatus(this.order()!._id, 'cancelled_by_customer').subscribe({
      next: res => { this.order.set(res.data.order); this._toastService.show('Order cancelled', 'info'); },
    });
  }
}
