export interface Category {
    _id: string;
    name: string;
    slug: string;
    image?: string;
    subcategories?: Subcategory[];
    isDeleted: boolean;
    deletedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Subcategory {
    _id: string;
    name: string;
    slug: string;
    category: Category | string;
    image?: string;
    isDeleted: boolean;
    deletedAt?: string;
    createdAt: string;
    updatedAt: string;
}