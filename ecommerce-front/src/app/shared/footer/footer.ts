import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageContentService } from '../../core/services/page-content.service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  year = new Date().getFullYear();
  social = signal<Record<string, string>>({});
  private pages = inject(PageContentService);
  ngOnInit() { this.pages.getPage('social').subscribe(res => this.social.set(res.data.content.content || {})); }
}
