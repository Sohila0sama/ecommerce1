import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { initFlowbite } from 'flowbite';
import { CartService } from './core/services/cart.service';
import { Toast } from './shared/toast/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toast],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('Frontend');


  private cart = inject(CartService);

  ngOnInit(): void {
    this.cart.loadCart().subscribe({ error: () => {} });
    initFlowbite();
  }
}
