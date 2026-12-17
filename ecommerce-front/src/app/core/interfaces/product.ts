import { Category, Subcategory } from "./category";

export interface Product {
    _id: string;
    name: string;
    description: string;
    image?: string;
    images?: string[];
    price: number;
    stock: number;
    slug: string;
    category: Category | string;
    subcategory?: Subcategory | string;
    sizes?: string[];
    colors?: string[];
    tags?: string[];
    isBestSeller?: boolean;
    isAvailable?: boolean;
    season?: string;
    isFeatured?: boolean;
    isNewArrival: boolean;
    totalSold: number;
    isDeleted: boolean;
    deletedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ProductFilters {
    page?: number;
    limit?: number;
    sort?: string;
    order?: 'asc' | 'desc';
    search?: string;
    category?: string;
    subcategory?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    isNewArrival?: boolean;
    isFeatured?: boolean;
}