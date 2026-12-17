import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  constructor(private _authService: AuthService, private _cartService: CartService, private _toastService: ToastService, private router: Router, private _activatedRoute: ActivatedRoute) { }

  private fb = inject(FormBuilder);

  loading = signal(false);
  showPwd = signal(false);

  form = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern(/^01[0-9]{9}$/)]],
    password: ['', Validators.required],
  });

  isInvalid(f: string) { const c = this.form.get(f); return !!(c?.invalid && c.touched); }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this._authService.login(this.form.value as any).subscribe({
      next: res => {
        this._cartService.mergeCart().subscribe();
        this._toastService.show(`Welcome back, ${res.data.user.name}!`, 'success');
        const returnUrl = this._activatedRoute.snapshot.queryParams['returnUrl'] || (res.data.user.role === 'admin' ? '/dashboard' : '/');
        this.router.navigateByUrl(returnUrl);
      },
      error: () => this.loading.set(false),
    });
  }
}
