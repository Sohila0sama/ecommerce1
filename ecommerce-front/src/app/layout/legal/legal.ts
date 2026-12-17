import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';

@Component({
  selector: 'app-legal',
  template: `
    <div class="max-w-3xl mx-auto px-4 py-16">
      <h1 class="text-3xl font-bold text-gray-900 mb-6">{{ title }}</h1>
      <p class="text-gray-600 leading-relaxed whitespace-pre-line">{{ body() || 'No content yet.' }}</p>
    </div>`,
})
export class Legal {
  private route = inject(ActivatedRoute);
  private pages = inject(PageContentService);
  title = this.route.snapshot.data['title'];
  body = signal('');
  ngOnInit() {
    this.pages.getPage(this.route.snapshot.data['page']).subscribe(res => this.body.set(res.data.content.content?.['body'] || ''));
  }
}
