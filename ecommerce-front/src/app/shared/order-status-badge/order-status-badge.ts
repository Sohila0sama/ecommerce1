import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-order-status-badge',
  imports: [],
  templateUrl: './order-status-badge.html',
  styleUrl: './order-status-badge.css',
})
export class OrderStatusBadge {
  @Input({ required: true }) status!: string;
  classes: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    preparing: 'bg-blue-100 text-blue-700',
    refunded: 'bg-orange-100 text-orange-700',
    shipped: 'bg-purple-100 text-purple-700',
    delivered: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    cancelled_by_admin: 'bg-red-100 text-red-700',
    cancelled_by_customer: 'bg-gray-100 text-gray-600',
  };
  labels: Record<string, string> = {
    pending: 'Pending', preparing: 'Preparing', refunded: 'Refunded', confirmed: 'Confirmed', shipped: 'Shipped',
    delivered: 'Delivered', rejected: 'Rejected',
    cancelled_by_admin: 'Cancelled (Admin)', cancelled_by_customer: 'Cancelled',
  };
}
