import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { AuthStore } from '../store/auth.store';

export const unauthorizedInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && req.url !== '/api/login') {
        authStore.logout();
        notificationService.error('A munkamenet lejárt. Jelentkezz be újra.');
      }

      return throwError(() => error);
    })
  );
};
