import { computed, Injectable, signal } from '@angular/core';
import { UserDto } from '../core/models/auth.model';

/**
 * AuthStore — Signal-based state management for authentication.
 * Persists to/from localStorage so the session survives page reloads.
 */
@Injectable({ providedIn: 'root' })
export class AuthStore {
    // ── Private writable signals ────────────────────────────────────────────────
    private readonly _currentUser = signal<UserDto | null>(null);
    private readonly _token = signal<string | null>(null);
    private readonly _isLoading = signal(false);

    // ── Public readonly signals ─────────────────────────────────────────────────
    readonly currentUser = this._currentUser.asReadonly();
    readonly token = this._token.asReadonly();
    readonly isLoading = this._isLoading.asReadonly();

    // ── Computed signals ────────────────────────────────────────────────────────
    readonly isAuthenticated = computed(() => !!this._token());
    readonly isAdmin = computed(() => this._currentUser()?.role === 'Admin');
    readonly displayName = computed(() => this._currentUser()?.username ?? 'Guest');
    readonly userId = computed(() => this._currentUser()?.id ?? 0);

    // ── Methods ─────────────────────────────────────────────────────────────────

    /** Rehydrate state from localStorage on app init */
    initialize(): void {
        const token = localStorage.getItem('task_token');
        const userStr = localStorage.getItem('task_user');
        if (token && userStr) {
            try {
                this._token.set(token);
                this._currentUser.set(JSON.parse(userStr));
            } catch {
                this.clearStorage();
            }
        }
    }

    setAuth(user: UserDto, token: string): void {
        this._currentUser.set(user);
        this._token.set(token);
        localStorage.setItem('task_token', token);
        localStorage.setItem('task_user', JSON.stringify(user));
    }

    logout(): void {
        this._currentUser.set(null);
        this._token.set(null);
        this.clearStorage();
    }

    setLoading(value: boolean): void {
        this._isLoading.set(value);
    }

    private clearStorage(): void {
        localStorage.removeItem('task_token');
        localStorage.removeItem('task_user');
    }
}
