import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { TaskStore } from '../../store/task.store';
import { AuthStore } from '../../store/auth.store';
import { Task } from '../../core/models/task.model';

const MOCK_TASK: Task = {
    id: 1, title: 'Test Task', description: 'A task', status: 'Pending',
    priority: 'Normal', createdById: 1, createdAt: new Date().toISOString(), isCompleted: false,
};

describe('DashboardComponent', () => {
    let fixture: ComponentFixture<DashboardComponent>;
    let component: DashboardComponent;
    let taskStore: TaskStore;
    let authStore: AuthStore;
    let httpMock: HttpTestingController;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DashboardComponent],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                TaskStore, AuthStore,
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(DashboardComponent);
        component = fixture.componentInstance;
        taskStore = TestBed.inject(TaskStore);
        authStore = TestBed.inject(AuthStore);
        httpMock = TestBed.inject(HttpTestingController);

        // Log in as a regular user
        authStore.setAuth(
            { id: 1, username: 'alice', email: 'alice@test.com', role: 'User' },
            'mock-token'
        );
        vi.useFakeTimers();
    });

    afterEach(() => {
        httpMock.verify();
        vi.useRealTimers();
    });

    it('should create', () => {
        fixture.detectChanges();
        httpMock.expectOne('http://localhost:5116/api/users/assignable').flush({ success: true, data: [] });
        httpMock.expectOne('http://localhost:5116/api/tasks/created').flush({ success: true, data: [] });
        expect(component).toBeTruthy();
    });

    it('should display task stats from store', () => {
        const tasks = [
            MOCK_TASK,
            { ...MOCK_TASK, id: 2, status: 'Completed', isCompleted: true },
        ];
        fixture.detectChanges();
        httpMock.expectOne('http://localhost:5116/api/users/assignable').flush({ success: true, data: [] });
        httpMock.expectOne('http://localhost:5116/api/tasks/created').flush({ success: true, data: tasks });

        expect(component.taskStore.myTaskStats().total).toBe(2);
        expect(component.taskStore.myTaskStats().completed).toBe(1);
    });

    it('should toggle task complete status', () => {
        fixture.detectChanges();
        httpMock.expectOne('http://localhost:5116/api/users/assignable').flush({ success: true, data: [] });
        httpMock.expectOne('http://localhost:5116/api/tasks/created').flush({ success: true, data: [MOCK_TASK] });

        component.toggleComplete(MOCK_TASK);

        const req = httpMock.expectOne('http://localhost:5116/api/tasks/1/status');
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body.status).toBe('Completed');
        req.flush({ success: true, data: { ...MOCK_TASK, status: 'Completed' } });
    });

    it('should show task form when showForm is true', () => {
        component.showForm.set(true);
        fixture.detectChanges();
        httpMock.expectOne('http://localhost:5116/api/users/assignable').flush({ success: true, data: [] });
        httpMock.expectOne('http://localhost:5116/api/tasks/created').flush({ success: true, data: [] });

        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.querySelector('.task-form-card')).toBeTruthy();
    });

    it('should filter tasks by search string', () => {
        const tasks = [
            MOCK_TASK,
            { ...MOCK_TASK, id: 2, title: 'Other Task' },
        ];
        fixture.detectChanges();
        httpMock.expectOne('http://localhost:5116/api/users/assignable').flush({ success: true, data: [] });
        httpMock.expectOne('http://localhost:5116/api/tasks/created').flush({ success: true, data: tasks });

        taskStore.setFilter({ search: 'Test' });
        expect(component.tasks().length).toBe(1);
        expect(component.tasks()[0].title).toBe('Test Task');
    });
});
