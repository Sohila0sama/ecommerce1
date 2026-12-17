import { Component, inject, signal } from '@angular/core';
import { PageContentService } from '../../core/services/page-content.service';

@Component({
  selector: 'app-about',
  imports: [],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {
  constructor(private _pageContentService: PageContentService) { }

  content = signal<any>({});
  ngOnInit() {
    this._pageContentService.getPage('about').subscribe(res => this.content.set(res.data.content.content || {}));
  }
}
