export interface User {
    _id: string;
    name: string;
    phone: string;
    gender: 'male' | 'female';
    address?: string;
    addresses?: { _id?: string; label?: string; text: string }[];
    email?: string;
    role: 'admin' | 'customer';
    isBlocked: boolean;
    isDeleted: boolean;
    deletedAt?: string;
    avatar?: string;
    createdAt: string;
    updatedAt: string;
}

export interface RegisterDto {
    name: string;
    phone: string;
    gender: 'male' | 'female';
    address?: string;
    email?: string;
    password: string;
}

export interface LoginDto {
    phone: string;
    password: string;
}

export interface AuthResponse {
    status: string;
    token: string;
    data: { user: User };
}