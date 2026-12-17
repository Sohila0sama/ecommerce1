export interface NavItem {
    label: string;
    path?: string;
    icon?: string;
    badge?: number;
    badgeType?: 'default' | 'warn';
    exact?: boolean;
    divider?: boolean;
    dividerLabel?: string;
}
