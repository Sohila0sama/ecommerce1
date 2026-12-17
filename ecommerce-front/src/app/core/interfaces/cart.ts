import { Product } from "./product";

export interface CartItem {
    _id: string;
    product: Product;
    quantity: number;
    price: number;
    isPriceChanged?: boolean;
    isUnavailable?: boolean;
}

export interface Cart {
    _id?: string;
    user?: string;
    sessionId?: string;
    items: CartItem[];
    totalPrice: number;
}

export interface AddToCartDto {
    productId: string;
    quantity: number;
}