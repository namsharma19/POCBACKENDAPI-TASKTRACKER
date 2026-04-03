import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { AuthStore } from '../../store/auth.store';
import { NotificationService } from './notification.service';
import { LoggingService } from './logging.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);
    private readonly authStore = inject(AuthStore);
    private readonly notification = inject(NotificationService);
    private readonly logger = inject(LoggingService);
    private readonly base = `${environment.apiUrl}/auth`;

    login(req: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.base}/login`, req).pipe(
            tap(res => {
                if (res.success && res.token && res.user) {
                    this.authStore.setAuth(res.user, res.token);
                    this.logger.log('success', 'Auth', `${res.user.username} logged in`);
                    this.notification.success(`Welcome back, ${res.user.username}!`);
                    this.router.navigate(['/dashboard']);
                }
            })
        );
    }

    register(req: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.base}/register`, req).pipe(
            tap(res => {
                if (res.success) {
                    this.logger.log('success', 'Auth', `${req.username} registered`);
                    this.notification.success('Registration successful! Please log in.');
                    this.router.navigate(['/login']);
                }
            })
        );
    }

    logout(): void {
        const name = this.authStore.displayName();
        this.authStore.logout();
        this.logger.log('info', 'Auth', `${name} logged out`);
        this.notification.info('Signed out successfully.');
        this.router.navigate(['/login']);
    }
}
