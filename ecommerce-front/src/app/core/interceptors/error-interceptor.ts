import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const message = err.error?.message || 'Something went wrong';
      if (err.status === 401) {
        auth.logout();
        router.navigate(['/auth/login']);
      } else if (err.status === 403) {
        toast.show('Access denied', 'error');
      } else if (err.status === 0) {
        toast.show('Network error. Please check your connection.', 'error');
      } else {
        toast.show(message, 'error');
      }
      return throwError(() => err);
    })
  );
};
