import { TestBed } from '@angular/core/testing';
import { LoggingService } from './logging.service';

describe('LoggingService', () => {
    let service: LoggingService;

    beforeEach(() => {
        // Clear sessionStorage before each test
        sessionStorage.clear();
        TestBed.configureTestingModule({});
        service = TestBed.inject(LoggingService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should start with empty logs if session is empty', () => {
        expect(service.logs().length).toBe(0);
    });

    it('should add a log entry', () => {
        service.log('info', 'Test', 'Hello World');
        const logs = service.logs();
        expect(logs.length).toBe(1);
        expect(logs[0].message).toBe('Hello World');
        expect(logs[0].level).toBe('info');
    });

    it('should persist logs to sessionStorage', () => {
        service.log('success', 'Storage', 'Persisted');
        const stored = sessionStorage.getItem('task_logs');
        expect(stored).toContain('Persisted');
    });

    it('should clear logs', () => {
        service.log('warning', 'Clear', 'To be cleared');
        service.clear();
        expect(service.logs().length).toBe(0);
    });
});
