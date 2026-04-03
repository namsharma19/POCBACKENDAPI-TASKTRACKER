# 🎯 Angular Concepts Implementation Guide

This document maps specific Angular concepts to their exact implementation in the **Task Tracker Frontend** project. It includes file paths, class names, code snippets, and explanations of "How" each concept is applied.

---

## 1. User Dashboard to Manage Tasks
- **File:** [dashboard.component.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/features/dashboard/dashboard.component.ts)
- **Class:** `DashboardComponent`
- **How:** Serves as the central hub for task management. It integrates stats (via `TaskStore`), a creation form, filtering logic, and a list of task cards.
- **Implementation Detail:** It dynamically switches between "All Tasks" for Admins and "My Tasks" for regular users.
```typescript
export class DashboardComponent implements OnInit, OnDestroy {
  readonly taskStore = inject(TaskStore);
  
  // Logical separation based on user role
  tasks = () => this.authStore.isAdmin()
    ? this.taskStore.filteredAllTasks()
    : this.taskStore.filteredMyTasks();

  createTask(): void {
    this.taskSvc.createTask(this.newTask).subscribe({ ... });
  }
}
```

## 2. Registration & Login with Proper Validations
- **Files:** 
  - [login.component.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/features/auth/login/login.component.ts)
  - [register.component.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/features/auth/register/register.component.ts)
- **Class:** `LoginComponent`, `RegisterComponent`
- **How:** Uses `ReactiveFormsModule` with granular validation rules (`Validators.required`, `Validators.minLength(6)`, `Validators.email`).
- **Implementation Detail:** Validation states are reflected in the UI using `isInvalid()` helper methods and `@if` blocks for error messages.
```typescript
form = this.fb.group({
  username: ['', Validators.required],
  password: ['', [Validators.required, Validators.minLength(6)]],
});

isInvalid(field: string): boolean {
  const c = this.form.get(field);
  return !!(c?.invalid && c.touched);
}
```

## 3. Error Messages for Failed API Calls and Log History View
- **File:** [history.component.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/features/history/history.component.ts)
- **Class:** `HistoryComponent`
- **How:** Failed API calls are caught in service subscribers (e.g., `AuthService`, `TaskService`) and logged via `LoggingService`. The `HistoryComponent` provides a searchable UI to view these logs.
- **Implementation Detail:** Logs are categorized by `Level` (Success, Info, Warning, Error) and `Category` (Auth, Tasks, HTTP).
```typescript
// Catching errors in LoginComponent
this.authSvc.login(this.form.getRawValue()).subscribe({
  error: (e) => {
    this.errorMsg.set(e?.error?.message ?? 'Login failed.');
  }
});

// Displaying logs in HistoryComponent
readonly filteredLogs = computed(() => {
  const logs = this.loggingService.logs();
  return logs.filter(l => this.filterLevel === 'All' || l.level === this.filterLevel);
});
```

## 4. Life Cycle Hooks for Refreshing Assigned Tasks (ngOnChanges)
- **File:** [assigned-tasks.component.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/features/assigned-tasks/assigned-tasks.component.ts)
- **Class:** `AssignedTasksComponent`
- **How:** Uses `ngOnChanges` to reload the task list whenever the `@Input() userId` is modified by a parent component.
- **Implementation Detail:** Only triggers a reload if the value actually changed and it's not the first initialization.
```typescript
export class AssignedTasksComponent implements OnInit, OnChanges {
  @Input() userId?: number;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['userId'] && !changes['userId'].firstChange) {
      this.loadTasks(); // Trigger refresh on input change
    }
  }

  ngOnInit(): void { this.loadTasks(); }
}
```

## 5. Pipes to Filter Tasks by Status/Priority
- **Files:**
  - [task-status-filter.pipe.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/shared/pipes/task-status-filter.pipe.ts)
  - [task-priority-filter.pipe.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/shared/pipes/task-priority-filter.pipe.ts)
- **Classes:** `TaskStatusFilterPipe`, `TaskPriorityFilterPipe`
- **How:** Pure pipes that accept a task list and a filter string, returning a new filtered array.
- **Implementation Detail:** Promotes reusability across different components like Dashboard and Global Search.
```typescript
@Pipe({ name: 'taskStatusFilter', standalone: true })
export class TaskStatusFilterPipe implements PipeTransform {
  transform(tasks: Task[], status: string): Task[] {
    return status === 'All' ? tasks : tasks.filter(t => t.status === status);
  }
}
```

## 6. Change Detection (OnPush)
- **Context:** Applied to all major feature components.
- **How:** Uses `ChangeDetectionStrategy.OnPush` to minimize re-renders. Component checks are only triggered by:
  1. Changes to `@Input()` properties.
  2. Events from the component or its children.
  3. **Angular Signals** updates.
- **Example:** See `DashboardComponent` or `AssignedTasksComponent` decorator.
```typescript
@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ...
})
```

## 7. Routing for Dashboard, Assigned Tasks, History
- **File:** [app.routes.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/app.routes.ts)
- **How:** Lazy-loaded routes documented with `loadComponent` for better performance. Protected by `authGuard`.
```typescript
export const routes: Routes = [
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'assigned-tasks',
    canActivate: [authGuard],
    loadComponent: () => import('./features/assigned-tasks/assigned-tasks.component').then(m => m.AssignedTasksComponent),
  },
  {
    path: 'history',
    canActivate: [authGuard],
    loadComponent: () => import('./features/history/history.component').then(m => m.HistoryComponent),
  },
];
```

## 8. Signals & State Management
- **Files:**
  - [task.store.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/store/task.store.ts)
  - [auth.store.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/store/auth.store.ts)
- **How:** Replaced traditional RxJS-heavy state with **Angular Signals**.
- **Implementation Detail:** Stores use `signal` for private state, `asReadonly()` for public exposure, and `computed` for derived state like statistics and filtered views.
```typescript
@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly _allTasks = signal<Task[]>([]);
  readonly allTasks = this._allTasks.asReadonly();

  // Derived state: Statistics update automatically when _allTasks changes
  readonly myTaskStats = computed(() => ({
    total: this._allTasks().length,
    pending: this._allTasks().filter(t => t.status === 'Pending').length,
    // ...
  }));
}
```

## 9. Unit Testing for Task Service, Guards, and Components
- **Files:** 
  - [task.service.spec.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/core/services/task.service.spec.ts)
  - [auth.guard.spec.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/core/guards/auth.guard.spec.ts)
  - [dashboard.component.spec.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/features/dashboard/dashboard.component.spec.ts)
- **How:** Uses `TestBed` to configure testing modules with spies for dependencies.
```typescript
it('should fetch tasks and update store', () => {
  const dummyTasks = [{ id: 1, title: 'Test Task' }];
  service.getAllTasks().subscribe(tasks => {
    expect(tasks).toEqual(dummyTasks);
  });
  const req = httpMock.expectOne('/api/tasks/all');
  req.flush(dummyTasks);
});
```

## 10. Dependency Injection (DI) with Notification/Logging Providers
- **Files:** 
  - [notification.service.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/core/services/notification.service.ts)
  - [logging.service.ts](file:///c:/Users/Namrata.sharma/source/repos/POCBackendAPI/POCBackendAPI/task-tracker-frontend/src/app/core/services/logging.service.ts)
- **How:** Global services provided in `'root'`. Interceptors and components use the functional `inject()` pattern.
```typescript
// Service definition
@Injectable({ providedIn: 'root' })
export class LoggingService { ... }

// Usage in an Interceptor or Component
private readonly logger = inject(LoggingService);
```

## 11. Data Sharing (Admin → User dashboard auto-updates)
- **How:** Implementation of the **Observer Pattern** via reactive stores.
- **Workflow:** 
  1. Admin creates/updates a task via `TaskService`.
  2. The service updates the global `TaskStore`.
  3. Every component injecting `TaskStore` (like `DashboardComponent`) receives the update instantly via computed signals.
  4. Real-time parity is further ensured by a 30-second polling interval in `DashboardComponent`.
```typescript
// dashboard.component.ts
ngOnInit() {
  this.loadTasks(); // Initial fetch
  // Shared data sync: Poll for updates every 30s
  this.refreshInterval = setInterval(() => this.loadTasks(), 30000);
}
```
