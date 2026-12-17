import { Component, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { NavItem } from '../core/interfaces/nav-item';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  auth = inject(AuthService);
  private router = inject(Router);

  collapsed = signal(false);
  mobileOpen = signal(false);
  pageTitle = signal('');

  navItems: NavItem[] = [
    { label: '', divider: true, dividerLabel: 'Overview' },
    {
      label: 'Dashboard', path: '/dashboard', exact: true,
      icon: 'dashboard', // Material Symbol Name
    },
    { label: '', divider: true, dividerLabel: 'Catalog' },
    {
      label: 'Products', path: '/dashboard/products',
      icon: 'inventory_2',
    },
    {
      label: 'Categories', path: '/dashboard/categories',
      icon: 'category',
    },
    {
      label: 'Subcategories', path: '/dashboard/subcategories',
      icon: 'account_tree',
    },
    { label: '', divider: true, dividerLabel: 'Sales' },
    {
      label: 'Orders', path: '/dashboard/orders',
      icon: 'shopping_cart',
    },
    {
      label: 'Reports', path: '/dashboard/reports',
      icon: 'bar_chart',
    },
    { label: '', divider: true, dividerLabel: 'Community' },
    {
      label: 'Users', path: '/dashboard/users',
      icon: 'group',
    },
    {
      label: 'Testimonials', path: '/dashboard/testimonials',
      icon: 'reviews',
    },
    {
      label: 'Messages', path: '/dashboard/messages',
      icon: 'mail',
    },
    { label: '', divider: true, dividerLabel: 'Content' },
    {
      label: 'Page Editor', path: '/dashboard/pages',
      icon: 'edit_note',
    },
  ];

  constructor() {
    // Update breadcrumb title on route change
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        const url = this.router.url.replace('/dashboard', '').replace('/', '');
        const matched = this.navItems.find(i => !i.divider && i.path === '/dashboard/' + url);
        this.pageTitle.set(url ? (matched?.label || url.charAt(0).toUpperCase() + url.slice(1)) : '');
      });
  }

  @HostListener('document:keydown.escape')
  onEsc() { this.mobileOpen.set(false); }
}
