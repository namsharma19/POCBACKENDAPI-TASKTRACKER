import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { LoggingService } from '../services/logging.service';
import { AuthStore } from '../../store/auth.store';

/**
 * Error interceptor — handles HTTP errors globally.
 * 401 → clears auth and redirects to login.
 * Others → shows a user-friendly toast notification.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const notification = inject(NotificationService);
    const logger = inject(LoggingService);
    const authStore = inject(AuthStore);
    const router = inject(Router);

    return next(req).pipe(
        catchError((err: HttpErrorResponse) => {
            let message = 'An unexpected error occurred.';

            if (err.status === 0) {
                message = 'Cannot reach the server. Ensure the backend is running.';
            } else if (err.status === 401) {
                authStore.logout();
                router.navigate(['/login']);
                message = 'Session expired. Please log in again.';
            } else if (err.status === 403) {
                message = 'You do not have permission for this action.';
            } else if (err.status === 404) {
                message = 'Resource not found.';
            } else if (err.error?.message) {
                message = err.error.message;
            } else if (err.message) {
                message = err.message;
            }

            notification.error(message);
            logger.log('error', 'HTTP', `${err.status} — ${req.url}`, message);
            return throwError(() => err);
        })
    );
};
