import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Testimonial } from '../../core/interfaces/testimonial';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { TestimonialService } from '../../core/services/testimonial.service';
import { RatingStars } from '../../shared/rating-stars/rating-stars';

@Component({
  selector: 'app-testimonials',
  imports: [CommonModule, ReactiveFormsModule, LoadingSpinner, RatingStars],
  templateUrl: './testimonials.html',
  styleUrl: './testimonials.css',
})
export class Testimonials {

  constructor(private _testimonialService: TestimonialService, public _authService: AuthService, private _toastService: ToastService) { }

  private fb = inject(FormBuilder);

  testimonials = signal<Testimonial[]>([]);
  loading = signal(true);
  submitting = signal(false);

  form = this.fb.group({
    guestName: [''],
    rating: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  ngOnInit() {
    this._testimonialService.getApproved().subscribe({
      next: res => { this.testimonials.set(res.data.testimonials); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  isUserObj(u: any): boolean { return typeof u === 'object' && u !== null; }

  submitReview() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    const v = this.form.value;
    const dto: any = { message: v.message!, rating: Number(v.rating) };
    if (!this._authService.isLoggedIn() && v.guestName) dto.guestName = v.guestName;
    this._testimonialService.create(dto).subscribe({
      next: () => {
        this._toastService.show('Thank you! Your review is pending approval.', 'success');
        this.form.reset();
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false),
    });
  }
}
