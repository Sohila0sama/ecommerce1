import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {

  constructor(private _authService: AuthService, private _cartService: CartService, private _toastService: ToastService, private router: Router) { }

  private fb = inject(FormBuilder);

  loading = signal(false);
  showPwd = signal(false);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^01[0-9]{9}$/)]],
    gender: ['', Validators.required],
    address: [''],
    email: ['', [Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  }, { validators: (g: AbstractControl) => g.get('password')?.value !== g.get('confirmPassword')?.value ? { mismatch: true } : null });

  isInvalid(f: string) { const c = this.form.get(f); return !!(c?.invalid && c.touched); }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    const { confirmPassword, ...dto } = this.form.value as any;
    if (!dto.email) delete dto.email;
    if (!dto.address) delete dto.address;
    console.log(dto);

    this._authService.register(dto).subscribe({
      next: res => {
        this._cartService.mergeCart().subscribe();
        this._toastService.show('Account created!', 'success');
        this.router.navigate(['/']);
      },
      error: () => this.loading.set(false),
    });
  }
}
