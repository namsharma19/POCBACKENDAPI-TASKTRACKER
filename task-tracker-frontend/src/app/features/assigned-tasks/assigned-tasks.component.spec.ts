import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AssignedTasksComponent } from './assigned-tasks.component';
import { TaskService } from '../../core/services/task.service';
import { TaskStore } from '../../store/task.store';
import { AuthStore } from '../../store/auth.store';
import { of } from 'rxjs';
import { SimpleChange } from '@angular/core';

describe('AssignedTasksComponent', () => {
  let component: AssignedTasksComponent;
  let fixture: ComponentFixture<AssignedTasksComponent>;
  let taskSvcMock: any;
  let taskStore: TaskStore;

  beforeEach(async () => {
    taskSvcMock = {
      getAssignedTasks: () => of({ success: true, data: [] }),
      updateStatus: () => of({ success: true, data: { id: 1, status: 'Completed' } })
    };

    await TestBed.configureTestingModule({
      imports: [AssignedTasksComponent],
      providers: [
        { provide: TaskService, useValue: taskSvcMock },
        TaskStore,
        AuthStore
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AssignedTasksComponent);
    component = fixture.componentInstance;
    taskStore = TestBed.inject(TaskStore);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tasks on init', () => {
    const spy = vi.spyOn(taskSvcMock, 'getAssignedTasks');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should log changes and reload tasks when userId @Input changes', () => {
    const spy = vi.spyOn(component, 'loadTasks');
    const changes = {
      userId: new SimpleChange(null, 123, false)
    };
    
    // Simulate userId being 100 initially then changed to 123
    component.userId = 123;
    component.ngOnChanges({
       userId: new SimpleChange(100, 123, false)
    });

    expect(component.changeLog().length).toBe(1);
    expect(component.changeLog()[0]).toContain('userId changed: 100 → 123');
    expect(spy).toHaveBeenCalled();
  });

  it('should format status class correctly', () => {
    expect(component.statusCls('Pending')).toBe('pending');
    expect(component.statusCls('In Progress')).toBe('inprogress');
    expect(component.statusCls('Completed')).toBe('completed');
    expect(component.statusCls('Unknown')).toBe('');
  });

  it('should call updateStatus service when changeStatus is triggered', () => {
    const spy = vi.spyOn(taskSvcMock, 'updateStatus');
    const mockTask = { id: 1, title: 'Test', status: 'Pending' } as any;
    const mockEvent = { target: { value: 'Completed' } } as any;

    component.changeStatus(mockTask, mockEvent);
    expect(spy).toHaveBeenCalledWith(1, 'Completed');
  });

  it('should identify overdue tasks', () => {
    const pastDate = '2020-01-01';
    const futureDate = '2099-01-01';
    expect(component.isOverdue(pastDate)).toBe(true);
    expect(component.isOverdue(futureDate)).toBe(false);
  });
});
