import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';
import { NotificationService } from '../services/notification.service';

/** Restricts routes to Admin-role users only. */
export const adminGuard: CanActivateFn = () => {
    const authStore = inject(AuthStore);
    const router = inject(Router);
    const notification = inject(NotificationService);

    if (authStore.isAdmin()) return true;

    notification.error('Admin access required.');
    return router.createUrlTree(['/dashboard']);
};
