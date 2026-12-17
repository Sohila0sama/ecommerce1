import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order } from '../../core/interfaces/order';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { OrderStatusBadge } from '../../shared/order-status-badge/order-status-badge';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-order-history',
  imports: [CommonModule, RouterLink, OrderStatusBadge, LoadingSpinner],
  templateUrl: './order-history.html',
  styleUrl: './order-history.css',
})
export class OrderHistory {

  constructor(private _orderService: OrderService) { }

  orders = signal<Order[]>([]);
  loading = signal(true);

  ngOnInit() {
    this._orderService.getMyOrders().subscribe({
      next: res => { this.orders.set(res.data.orders); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
