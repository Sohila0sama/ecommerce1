import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {

  constructor(private _authService: AuthService, private _toastService: ToastService) { }

  private fb = inject(FormBuilder);

  saving = signal(false);
  form = this.fb.group({ name: ['', Validators.required], phone: ['', Validators.required], gender: [''], address: [''], email: [''] });
  ngOnInit() { const u = this._authService.currentUser(); if (u) this.form.patchValue(u as any); }
  newLabel = '';
  newAddress = '';
  get addresses() { return this._authService.currentUser()?.addresses || []; }
  private saveAddresses(addresses: { _id?: string; label?: string; text: string }[]) {
    this._authService.updateMe({ addresses }).subscribe(() => this._toastService.show('Addresses updated', 'success'));
  }
  addAddress() {
    if (!this.newAddress.trim()) return;
    this.saveAddresses([...this.addresses, { label: this.newLabel, text: this.newAddress }]);
    this.newLabel = this.newAddress = '';
  }
  removeAddress(i: number) { this.saveAddresses(this.addresses.filter((_, x) => x !== i)); }
  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this._authService.updateMe(this.form.value as any).subscribe({
      next: () => { this._toastService.show('Profile updated!', 'success'); this.saving.set(false); },
      error: () => this.saving.set(false),
    });
  }
}
