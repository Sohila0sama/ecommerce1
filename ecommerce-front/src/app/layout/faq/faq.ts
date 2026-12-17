import { Component, inject, signal } from '@angular/core';
import { PageContentService } from '../../core/services/page-content.service';

@Component({
  selector: 'app-faq',
  imports: [],
  templateUrl: './faq.html',
  styleUrl: './faq.css',
})
export class Faq {
  openFaq: number | null = null;
  faqs = signal<{ q: string; a: string; isDeleted?: boolean }[]>([]);
  private pages = inject(PageContentService);

  ngOnInit() {
    this.pages.getPage('faq').subscribe(res =>
      this.faqs.set((res.data.content.content?.['items'] || []).filter((f: any) => !f.isDeleted)));
  }

  toggleFaq(i: number) { this.openFaq = this.openFaq === i ? null : i; }
}
