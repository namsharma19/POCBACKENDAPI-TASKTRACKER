import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskService, ApiResponse } from './task.service';
import { TaskStore } from '../../store/task.store';
import { NotificationService } from './notification.service';
import { LoggingService } from './logging.service';
import { Task } from '../models/task.model';

const MOCK_TASK: Task = {
    id: 1, title: 'Test Task', description: 'Desc', status: 'Pending',
    priority: 'Normal', createdById: 1, createdAt: new Date().toISOString(), isCompleted: false,
};

describe('TaskService', () => {
    let service: TaskService;
    let httpMock: HttpTestingController;
    let taskStore: TaskStore;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                TaskService, TaskStore, NotificationService, LoggingService,
            ],
        });
        service = TestBed.inject(TaskService);
        httpMock = TestBed.inject(HttpTestingController);
        taskStore = TestBed.inject(TaskStore);
    });

    afterEach(() => httpMock.verify());

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should load assigned tasks and update store', () => {
        const mockRes: ApiResponse<Task[]> = { success: true, data: [MOCK_TASK] };

        service.getAssignedTasks().subscribe(res => {
            expect(res.success).toBe(true);
            expect(res.data?.length).toBe(1);
        });

        const req = httpMock.expectOne('http://localhost:5116/api/tasks/assigned');
        expect(req.request.method).toBe('GET');
        req.flush(mockRes);

        expect(taskStore.assignedTasks().length).toBe(1);
        expect(taskStore.assignedTasks()[0].title).toBe('Test Task');
    });

    it('should add task to store on createTask', () => {
        const dto = { title: 'New Task', description: 'Desc' };
        const mockRes: ApiResponse<Task> = { success: true, data: { ...MOCK_TASK, id: 99, title: 'New Task' } };

        service.createTask(dto).subscribe();

        const req = httpMock.expectOne('http://localhost:5116/api/tasks');
        expect(req.request.method).toBe('POST');
        req.flush(mockRes);

        expect(taskStore.myTasks().some(t => t.id === 99)).toBe(true);
    });

    it('should remove task from store on deleteTask', () => {
        taskStore.setMyTasks([MOCK_TASK]);
        service.deleteTask(1).subscribe();

        const req = httpMock.expectOne('http://localhost:5116/api/tasks/1');
        expect(req.request.method).toBe('DELETE');
        req.flush({ success: true, message: 'Deleted' });

        expect(taskStore.myTasks().find(t => t.id === 1)).toBeUndefined();
    });

    it('should update task status in store', () => {
        taskStore.setMyTasks([MOCK_TASK]);
        const updated = { ...MOCK_TASK, status: 'Completed' as const };
        const mockRes: ApiResponse<Task> = { success: true, data: updated };

        service.updateStatus(1, 'Completed').subscribe();

        const req = httpMock.expectOne('http://localhost:5116/api/tasks/1/status');
        expect(req.request.method).toBe('PATCH');
        req.flush(mockRes);

        expect(taskStore.myTasks()[0].status).toBe('Completed');
    });

    it('should filter myTasks by status using computed signal', () => {
        taskStore.setMyTasks([
            MOCK_TASK,
            { ...MOCK_TASK, id: 2, status: 'Completed' },
        ]);
        taskStore.setFilter({ status: 'Completed' });
        expect(taskStore.filteredMyTasks().length).toBe(1);
        expect(taskStore.filteredMyTasks()[0].status).toBe('Completed');
    });
});
