
import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  constructor(
    public _authService: AuthService,
    public _cartService: CartService,
    private _orderService: OrderService,
    private _toastService: ToastService,
    private router: Router
  ) {}

  private fb = inject(FormBuilder);

  submitting = signal(false);

  form = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern(/^01[0-9]{9}$/)]],
    shippingAddress: ['', [Validators.required, Validators.minLength(10)]],
  });
  addressId = '';

  ngOnInit() {
    const user = this._authService.currentUser();
    this.form.patchValue({ phone: user?.phone || '', shippingAddress: user?.address || '' });
    this._authService.getMe().subscribe();
  }

  useAddress(id: string) {
    this.addressId = id;
    const found = this._authService.currentUser()?.addresses?.find(a => a._id === id);
    this.form.patchValue({ shippingAddress: found?.text || this._authService.currentUser()?.address || '' });
  }

  isInvalid(field: string): boolean {
    const control = this.form.get(field);

    return !!(control && control.invalid && control.touched);
  }

  placeOrder() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    const formValue = this.form.value;
    const dto = {
      phone: formValue.phone!,
      shippingAddress: formValue.shippingAddress!,
      ...(this.addressId && { addressId: this.addressId }),
    };

    this._orderService.createOrder(dto).subscribe({
      next: (res) => {
        this._toastService.show(
          'Order placed successfully! 🎉',
          'success'
        );

        this.submitting.set(false);

        this._cartService.reset();
        this.router.navigate(['/orders', res.data.order._id]);
      },
      error: () => {
        this.submitting.set(false);
      },
    });
  }
}
