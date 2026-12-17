import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PageContentService } from '../../core/services/page-content.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-contact',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  sent = signal(false);
  form = this.fb.group({ name: ['', Validators.required], email: ['', [Validators.required, Validators.email]], message: ['', [Validators.required, Validators.minLength(10)]] });
  contactInfo = [
    { icon: '📧', label: 'Email', value: 'info@youthclothes.com' },
    { icon: '📞', label: 'Phone', value: '+20 100 000 0000' },
    { icon: '📍', label: 'Address', value: 'Cairo, Egypt' },
    { icon: '🕐', label: 'Hours', value: 'Sun–Thu, 9am–6pm EET' },
  ];
  private http = inject(HttpClient);
  private pages = inject(PageContentService);

  ngOnInit() {
    this.pages.getPage('contact').subscribe(res => {
      const c = res.data.content.content || {};
      const keys: Record<string, string> = { Email: 'email', Phone: 'phone', Address: 'address' };
      this.contactInfo = this.contactInfo.map(i => ({ ...i, value: c[keys[i.label]] || i.value }));
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.sent.set(true);
    this.http.post(`${environment.apiUrl}/messages`, this.form.value).subscribe({
      next: () => this.toast.show('Message sent! We\'ll get back to you soon.', 'success'),
      error: () => this.sent.set(false),
    });
  }
}
