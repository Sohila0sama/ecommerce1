import { Product } from "./product";
import { User } from "./user";

export type OrderStatus =
    | 'pending'
    | 'confirmed'
    | 'preparing'
    | 'refunded'
    | 'shipped'
    | 'delivered'
    | 'rejected'
    | 'cancelled_by_admin'
    | 'cancelled_by_customer';

export interface OrderItem {
    product: Product | string;
    name: string;
    image?: string;
    price: number;
    quantity: number;
    size?: string;
    color?: string;
}

export interface Order {
    _id: string;
    customer?: User | string;
    guestInfo?: { name: string; phone: string; address: string };
    orderItems: OrderItem[];
    status: OrderStatus;
    totalPrice: number;
    shippingAddress: string;
    phone: string;
    paymentMethod: string;
    orderedAt: string;
    statusHistory: { status: string; changedAt: string; changedBy?: string; note?: string }[];
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateOrderDto {
    shippingAddress: string;
    phone: string;
    sessionId?: string;
    guestInfo?: { name: string; phone: string; address: string };
}