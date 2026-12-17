export interface PageContent {
    _id: string;
    page: 'home' | 'about' | 'contact' | 'faq' | 'testimonials';
    content: Record<string, any>;
    updatedAt: string;
}