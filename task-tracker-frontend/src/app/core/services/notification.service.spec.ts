import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
    let service: NotificationService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(NotificationService);
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should add a success notification', () => {
        service.success('Operation succeeded');
        expect(service.notifications().length).toBe(1);
        expect(service.notifications()[0].message).toBe('Operation succeeded');
        expect(service.notifications()[0].level).toBe('success');
    });

    it('should show info message and correctly indicate hasNotifications()', () => {
        expect(service.hasNotifications()).toBe(false);
        service.info('Update available');
        expect(service.hasNotifications()).toBe(true);
        expect(service.notifications()[0].level).toBe('info');
    });

    it('should dismiss a notification', () => {
        service.warning('First');
        const id = service.notifications()[0].id;
        service.dismiss(id);
        expect(service.notifications().length).toBe(0);
    });

    it('should auto-dismiss after timeout', () => {
        service.error('Failed to connect');
        expect(service.notifications().length).toBe(1);
        
        // Fast-forward 5 seconds
        vi.advanceTimersByTime(5000);
        
        expect(service.notifications().length).toBe(0);
    });
});
