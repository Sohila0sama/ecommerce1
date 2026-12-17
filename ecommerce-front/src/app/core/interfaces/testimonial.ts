import { User } from "./user";

export type TestimonialStatus = 'pending' | 'approved' | 'ignored';

export interface Testimonial {
    _id: string;
    user?: User | string;
    guestName?: string;
    message: string;
    rating: number;
    status: TestimonialStatus;
    isDeleted: boolean;
    deletedAt?: string;
    createdAt: string;
    updatedAt: string;
}