import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { ReportService } from '../../core/services/report.service';
import { ReportData } from '../../core/interfaces/report';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

@Component({
  selector: 'app-reports',
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports {
  private reportsSvc = inject(ReportService);
  uploadsUrl = environment.uploadsUrl;

  startDate = '';
  endDate = '';
  loading = signal(false);
  error = signal('');
  report = signal<ReportData | null>(null);
  reportLabel = signal('');

  hasData = computed(() => !!this.report());
  avgOrderValue = computed(() => {
    const s = this.report()?.overallStats;
    if (!s || s.totalOfPurchases === 0) return 0;
    return Math.round(s.totalSalesAmount / s.totalOfPurchases);
  });
  avgUnitsPerPurchase = computed(() => {
    const s = this.report()?.overallStats;
    if (!s || s.totalOfPurchases === 0) return '0';
    return (s.totalQuantity / s.totalOfPurchases).toFixed(1);
  });

  cmp = { from1: '', to1: '', from2: '', to2: '' };
  comparison = signal<{ label: string; sales: number; units: number; orders: number }[]>([]);
  compare() {
    const c = this.cmp;
    if (!c.from1 || !c.to1 || !c.from2 || !c.to2) return;
    this.comparison.set([]);
    [[c.from1, c.to1], [c.from2, c.to2]].forEach(([from, to], i) =>
      this.reportsSvc.getSalesReport(from, to).subscribe(res => {
        const s = res.data.overallStats;
        this.comparison.update(list => {
          const next = [...list];
          next[i] = { label: `${from} to ${to}`, sales: s.totalSalesAmount, units: s.totalQuantity, orders: s.totalOfPurchases };
          return next;
        });
      }));
  }

  quickRanges = [
    { label: 'This month', fn: () => this.thisMonth() },
    { label: 'Last month', fn: () => this.lastMonth() },
    { label: 'Last 3 months', fn: () => this.lastNMonths(3) },
    { label: 'This year', fn: () => this.thisYear() },
    { label: 'All time', fn: () => { this.startDate = ''; this.endDate = ''; } },
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.reportsSvc.getSalesReport(this.startDate || undefined, this.endDate || undefined).subscribe({
      next: res => { this.report.set(res.data); this.reportLabel.set(res.message); this.loading.set(false); },
      error: err => { this.error.set(err?.error?.message || 'Failed to load report.'); this.loading.set(false); },
    });
  }

  reset() { this.startDate = ''; this.endDate = ''; this.report.set(null); this.reportLabel.set(''); this.error.set(''); }
  applyRange(r: { label: string; fn: () => void }) { r.fn(); this.load(); }

  barHeight(value: number): number {
    const max = Math.max(...(this.report()?.monthlySales.map(m => m.totalRevenue) ?? [1]), 1);
    return Math.max((value / max) * 100, 2);
  }
  productBarWidth(revenue: number): number {
    const max = Math.max(...(this.report()?.topProducts.map(p => p.revenue) ?? [1]), 1);
    return (revenue / max) * 100;
  }
  monthLabel(m: { _id: { year: number; month: number } }): string {
    return MONTHS[m._id.month - 1] + ' ' + m._id.year;
  }
  avatarBg(i: number): string { return ['#eef2ff', '#ecfdf5', '#fff7ed', '#fdf2f8', '#eff6ff'][i % 5]; }
  avatarColor(i: number): string { return ['#4f46e5', '#059669', '#ea580c', '#db2777', '#2563eb'][i % 5]; }

  private fmt(d: Date): string { return d.toISOString().split('T')[0]; }
  private thisMonth() { const n = new Date(); this.startDate = this.fmt(new Date(n.getFullYear(), n.getMonth(), 1)); this.endDate = this.fmt(new Date(n.getFullYear(), n.getMonth() + 1, 0)); }
  private lastMonth() { const n = new Date(); this.startDate = this.fmt(new Date(n.getFullYear(), n.getMonth() - 1, 1)); this.endDate = this.fmt(new Date(n.getFullYear(), n.getMonth(), 0)); }
  private lastNMonths(n: number) { const e = new Date(), s = new Date(); s.setMonth(s.getMonth() - n); this.startDate = this.fmt(s); this.endDate = this.fmt(e); }
  private thisYear() { const y = new Date().getFullYear(); this.startDate = y + '-01-01'; this.endDate = y + '-12-31'; }

  exportCSV() {
    const d = this.report(); if (!d) return;
    const rows = [
      ['Month', 'Revenue (EGP)', 'Units', 'Purchases'],
      ...d.monthlySales.map(m => [this.monthLabel(m), m.totalRevenue, m.totalQuantity, m.totalPurchases]),
      [],
      ['Product', 'Revenue (EGP)', 'Units'],
      ...d.topProducts.map(p => [p.name, p.revenue, p.totalQuantity]),
      [],
      ['Customer', 'Email', 'Spent (EGP)', 'Purchases'],
      ...d.salesByUser.map(u => [u.name, u.email || '', u.totalSpent, u.totalPurchases]),
    ];
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'sales-report.csv' });
    a.click(); URL.revokeObjectURL(a.href);
  }
}
