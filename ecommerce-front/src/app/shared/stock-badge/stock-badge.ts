import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stock-badge',
  imports: [],
  templateUrl: './stock-badge.html',
  styleUrl: './stock-badge.css',
})
export class StockBadge {
  @Input({ required: true }) stock!: number;
}
