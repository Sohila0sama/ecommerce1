
import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Order } from '../../core/interfaces/order';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { OrderStatusBadge } from '../../shared/order-status-badge/order-status-badge';
import { Pagination } from '../../shared/pagination/pagination';

interface OrderFilters {
  page: number;
  limit: number;
  status?: string;
  startDate?: string;
  endDate?: string;
}

const ALL_STATUSES = [
  'pending',
  'preparing',
  'shipped',
  'delivered',
  'rejected',
  'cancelled_by_admin',
  'cancelled_by_customer',
  'refunded',
];

@Component({
  selector: 'app-orders',
  imports: [
    CommonModule,
    FormsModule,
    OrderStatusBadge,
    LoadingSpinner,
    Pagination,
    ConfirmModal,
  ],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders {
  constructor(
    private _orderService: OrderService,
    private toast: ToastService
  ) {}

  uploadsUrl = environment.uploadsUrl;

  orders = signal<Order[]>([]);
  loading = signal(true);
  currentPage = signal(1);
  totalPages = signal(1);
  totalResults = signal(0);

  filterStatus = '';
  startDate = '';
  endDate = '';

  detailModalOpen = signal(false);
  selectedOrder = signal<Order | null>(null);

  allStatuses = ALL_STATUSES;

  statusLabels: Record<string, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    refunded: 'Refunded',
    shipped: 'Shipped',
    delivered: 'Delivered',
    rejected: 'Rejected',
    cancelled_by_admin: 'Cancelled (Admin)',
    cancelled_by_customer: 'Cancelled',
  };

  statusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);

    const filters: OrderFilters = {
      page: this.currentPage(),
      limit: 10,
    };

    if (this.filterStatus) {
      filters.status = this.filterStatus;
    }

    if (this.startDate) {
      filters.startDate = this.startDate;
    }

    if (this.endDate) {
      filters.endDate = this.endDate;
    }

    this._orderService.getAll(filters).subscribe({
      next: (res) => {
        this.orders.set(res.data.orders);
        this.totalResults.set(res.totalResults);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.load();
  }

  clearFilters() {
    this.filterStatus = '';
    this.startDate = '';
    this.endDate = '';

    this.currentPage.set(1);
    this.load();
  }

  onStatusChange(event: Event, order: Order) {
    const status = (event.target as HTMLSelectElement).value;

    if (status === order.status) {
      return;
    }

    this._orderService.updateStatus(order._id, status).subscribe({
      next: (res) => {
        this.toast.show(
          `Order status updated to "${this.statusLabel(status)}"`,
          'success'
        );

        const index = this.orders().findIndex(
          (item) => item._id === order._id
        );

        if (index > -1) {
          const updatedOrders = [...this.orders()];
          updatedOrders[index] = res.data.order;

          this.orders.set(updatedOrders);
        }
      },
    });
  }

  viewOrder(order: Order) {
    this.selectedOrder.set(order);
    this.detailModalOpen.set(true);
  }

  getCustomerName(order: Order): string {
    const customer = order.customer;

    if (
      customer &&
      typeof customer === 'object' &&
      'name' in customer &&
      typeof customer.name === 'string'
    ) {
      return customer.name;
    }

    if (order.guestInfo?.name) {
      return `${order.guestInfo.name} (Guest)`;
    }

    return 'Guest';
  }
}
