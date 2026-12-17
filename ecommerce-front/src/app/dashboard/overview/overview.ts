
import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';

interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  outOfStock: number;
  totalUsers: number;
  unreadMessages: number;
  pendingTestimonials: number;
}

interface StatCard {
  label: string;
  value: number | string;
  icon: string;
  iconBg: string;
  change: number | null;
  changePositive?: boolean;
}

interface QuickLink {
  label: string;
  path: string;
  icon: string;
  iconBg: string;
  desc: string;
}

@Component({
  selector: 'app-overview',
  imports: [CommonModule, RouterLink, LoadingSpinner],
  templateUrl: './overview.html',
  styleUrl: './overview.css',
})
export class Overview {
  constructor(private _orderService: OrderService) {}

  loading = signal(true);
  statCards = signal<StatCard[]>([]);

  quickLinks: QuickLink[] = [
    {
      label: 'Add Product',
      path: '/dashboard/products',
      icon: '👕',
      iconBg: 'bg-blue-50',
      desc: 'Create a new product listing',
    },
    {
      label: 'Manage Orders',
      path: '/dashboard/orders',
      icon: '📦',
      iconBg: 'bg-yellow-50',
      desc: 'View & update order statuses',
    },
    {
      label: 'View Reports',
      path: '/dashboard/reports',
      icon: '📈',
      iconBg: 'bg-green-50',
      desc: 'Sales reports by date range',
    },
    {
      label: 'Edit Pages',
      path: '/dashboard/pages',
      icon: '✏️',
      iconBg: 'bg-purple-50',
      desc: 'Update website content',
    },
  ];

  ngOnInit() {
    this._orderService.getStats().subscribe({
      next: (res) => {
        const stats = res.data as unknown as DashboardStats;

        this.statCards.set([
          {
            label: 'Total Orders',
            value: stats.totalOrders,
            icon: '📦',
            iconBg: 'bg-blue-50',
            change: null,
          },
          {
            label: 'Pending Orders',
            value: stats.pendingOrders,
            icon: '⏳',
            iconBg: 'bg-yellow-50',
            change: null,
          },
          {
            label: 'Delivered',
            value: stats.deliveredOrders,
            icon: '✅',
            iconBg: 'bg-green-50',
            change: null,
          },
          {
            label: 'Total Revenue',
            value: 'EGP ' + (stats.totalRevenue || 0).toLocaleString(),
            icon: '💰',
            iconBg: 'bg-emerald-50',
            change: null,
          },
          {
            label: 'Out of Stock',
            value: stats.outOfStock,
            icon: '⚠️',
            iconBg: 'bg-red-50',
            change: null,
          },
          {
            label: 'Customers',
            value: stats.totalUsers,
            icon: '👥',
            iconBg: 'bg-indigo-50',
            change: null,
          },
          { label: 'Unseen Messages', value: stats.unreadMessages, icon: '✉️', iconBg: 'bg-indigo-50', change: null },
          { label: 'Pending Testimonials', value: stats.pendingTestimonials, icon: '⭐', iconBg: 'bg-yellow-50', change: null },
        ]);

        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
