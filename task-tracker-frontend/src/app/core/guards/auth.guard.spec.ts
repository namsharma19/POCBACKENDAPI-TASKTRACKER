import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthStore } from '../../store/auth.store';

describe('authGuard', () => {
    let authStore: AuthStore;
    let router: Router;

    const mockRoute = {} as ActivatedRouteSnapshot;
    const mockState = { url: '/dashboard' } as RouterStateSnapshot;

    function executeGuard() {
        return TestBed.runInInjectionContext(() =>
            authGuard(mockRoute, mockState)
        );
    }

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                AuthStore,
                {
                    provide: Router,
                    useValue: {
                        createUrlTree: (cmds: string[], extras: object) => ({ commands: cmds, extras }),
                        navigate: vi.fn(),
                    },
                },
            ],
        });
        authStore = TestBed.inject(AuthStore);
        router = TestBed.inject(Router);
    });

    it('should allow access when user is authenticated', () => {
        // Set a user in store to simulate logged in state
        authStore.setAuth(
            { id: 1, username: 'testuser', email: 'test@test.com', role: 'User' },
            'mock-jwt-token'
        );

        const result = executeGuard();
        expect(result).toBe(true);
    });

    it('should redirect to /login when not authenticated', () => {
        authStore.logout(); // ensure no token
        const result = executeGuard() as any;

        // Should be a UrlTree redirecting to /login
        expect(result).not.toBe(true);
        expect(result.commands).toEqual(['/login']);
        expect(result.extras?.queryParams?.returnUrl).toBe('/dashboard');
    });

    it('should preserve returnUrl as query param', () => {
        const specificState = { url: '/assigned-tasks' } as RouterStateSnapshot;
        authStore.logout();

        const result = TestBed.runInInjectionContext(() =>
            authGuard(mockRoute, specificState)
        ) as any;

        expect(result.extras?.queryParams?.returnUrl).toBe('/assigned-tasks');
    });
});
