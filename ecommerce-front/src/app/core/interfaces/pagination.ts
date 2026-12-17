export interface PaginatedResponse<T> {
    status: string;
    page: number;
    limit: number;
    totalPages: number;
    totalResults: number;
    data: { [key: string]: T[] };
}

export interface ApiResponse<T> {
    status: string;
    data: T;
    message?: string;
}