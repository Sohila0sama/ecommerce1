import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';
import { Layout } from './layout/layout';
import { Products } from './layout/products/products';

export const routes: Routes = [
    // Public pages
    {
        path: '', component: Layout, children: [
            { path: '', loadComponent: () => import('./layout/home/home').then(m => m.Home) },
            { path: 'products', component: Products },
            { path: 'products/:slug', loadComponent: () => import('./layout/product-detail/product-detail').then(m => m.ProductDetail) },
            { path: 'cart', loadComponent: () => import('./layout/cart/cart').then(m => m.Cart) },
            { path: 'checkout', canActivate: [authGuard], loadComponent: () => import('./layout/checkout/checkout').then(m => m.Checkout) },
            { path: 'about', loadComponent: () => import('./layout/about/about').then(m => m.About) },
            { path: 'contact', loadComponent: () => import('./layout/contact/contact').then(m => m.Contact) },
            { path: 'faq', loadComponent: () => import('./layout/faq/faq').then(m => m.Faq) },
            { path: 'testimonials', loadComponent: () => import('./layout/testimonials/testimonials').then(m => m.Testimonials) },
            { path: 'terms', data: { page: 'terms', title: 'Terms & Conditions' }, loadComponent: () => import('./layout/legal/legal').then(m => m.Legal) },
            { path: 'privacy', data: { page: 'privacy', title: 'Privacy Policy' }, loadComponent: () => import('./layout/legal/legal').then(m => m.Legal) },
            { path: 'copyrights', data: { page: 'copyrights', title: 'Copyrights' }, loadComponent: () => import('./layout/legal/legal').then(m => m.Legal) },
            { path: 'orders', canActivate: [authGuard], loadComponent: () => import('./layout/order-history/order-history').then(m => m.OrderHistory) },
            { path: 'orders/:id', canActivate: [authGuard], loadComponent: () => import('./layout/order-detail/order-detail').then(m => m.OrderDetail) },
            { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./layout/profile/profile').then(m => m.Profile) },
        ]
    },

    // Auth
    {
        path: 'auth',
        children: [
            { path: 'login', loadComponent: () => import('./layout/auth/login/login').then(m => m.Login) },
            { path: 'register', loadComponent: () => import('./layout/auth/register/register').then(m => m.Register) },
            { path: '', redirectTo: 'login', pathMatch: 'full' },
        ]
    },

    // Dashboard (admin)
    {
        path: 'dashboard',
        canActivate: [authGuard, adminGuard],
        loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard),
        children: [
            { path: '', loadComponent: () => import('./dashboard/overview/overview').then(m => m.Overview) },
            { path: 'products', loadComponent: () => import('./dashboard/products/products').then(m => m.Products) },
            { path: 'orders', loadComponent: () => import('./dashboard/orders/orders').then(m => m.Orders) },
            { path: 'users', loadComponent: () => import('./dashboard/users/users').then(m => m.Users) },
            { path: 'categories', loadComponent: () => import('./dashboard/categories/categories').then(m => m.Categories) },
            { path: 'subcategories', loadComponent: () => import('./dashboard/subcategories/subcategories').then(m => m.Subcategories) },
            { path: 'testimonials', loadComponent: () => import('./dashboard/testimonials/testimonials').then(m => m.Testimonials) },
            { path: 'messages', loadComponent: () => import('./dashboard/messages/messages').then(m => m.Messages) },
            { path: 'reports', loadComponent: () => import('./dashboard/reports/reports').then(m => m.Reports) },
            { path: 'pages', loadComponent: () => import('./dashboard/page-editor/page-editor').then(m => m.PageEditor) },
        ]
    },

    { path: '**', loadComponent: () => import('./notfound/notfound').then(m => m.Notfound) },
];
