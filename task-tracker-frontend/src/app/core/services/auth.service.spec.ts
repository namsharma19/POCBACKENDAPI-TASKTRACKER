import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { AuthStore } from '../../store/auth.store';
import { environment } from '../../../environments/environment';
import { NotificationService } from './notification.service';
import { LoggingService } from './logging.service';

describe('AuthService', () => {
    let service: AuthService;
    let httpMock: HttpTestingController;
    let authStore: AuthStore;
    let router: Router;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                AuthService, 
                AuthStore, 
                NotificationService, 
                LoggingService,
                { provide: Router, useValue: { navigate: vi.fn() } }
            ]
        });
        service = TestBed.inject(AuthService);
        httpMock = TestBed.inject(HttpTestingController);
        authStore = TestBed.inject(AuthStore);
        router = TestBed.inject(Router);
        localStorage.clear();
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should login correctly and store info in authStore', () => {
        const mockResponse = {
            success: true,
            token: 'test-token',
            user: { id: 1, username: 'tester', role: 'Admin' }
        } as any;

        service.login({ username: 'tester', password: 'password' }).subscribe();

        const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);

        expect(authStore.token()).toBe('test-token');
        expect(authStore.currentUser()?.username).toBe('tester');
    });

    it('should register correctly', () => {
        const mockResponse = { success: true, message: 'Success' } as any;
        service.register({ username: 'new', email: 'n@e.com', password: 'pwd' }).subscribe();

        const req = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);
    });

    it('should logout and clear authStore', () => {
        const spy = vi.spyOn(authStore, 'logout');
        service.logout();
        expect(spy).toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
});
