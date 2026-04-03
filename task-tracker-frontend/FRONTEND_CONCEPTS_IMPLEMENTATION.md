# 📚 Frontend Concepts Implementation - Complete Guide

## Angular Concepts Used in Task Tracker Frontend Application

This comprehensive guide documents all Angular concepts, patterns, and best practices implemented in the Task Tracker frontend application. Each concept includes file names, class names, complete code snippets, and detailed explanations.

---

## Table of Contents

1. [Routing & Navigation](#1-routing--navigation)
2. [Signals & State Management](#2-signals--state-management)
3. [Dependency Injection](#3-dependency-injection)
4. [Change Detection Strategy](#4-change-detection-strategy)
5. [Lifecycle Hooks (ngOnChanges)](#5-lifecycle-hooks-ngonchanges)
6. [Forms & Validation](#6-forms--validation)
7. [Error Handling & Logging](#7-error-handling--logging)
8. [Pipes & Filtering](#8-pipes--filtering)
9. [Data Sharing Between Components](#9-data-sharing-between-components)
10. [Component Architecture](#10-component-architecture)
11. [User Dashboard](#11-user-dashboard)
12. [Unit Testing](#12-unit-testing)

---

## 1. Routing & Navigation

### Overview
The application uses Angular Router to navigate between Login, Register, Dashboard, Assigned Tasks, and History pages.

### File: `src/app/app.routes.ts`
**Purpose**: Define all application routes and route guards

```typescript
import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { AssignedTasksComponent } from './features/assigned-tasks/assigned-tasks.component';
import { HistoryComponent } from './features/history/history.component';

export const routes: Routes = [
  // Default redirect to dashboard
  { 
    path: '', 
    redirectTo: '/dashboard', 
    pathMatch: 'full' 
  },

  // Public routes (no authentication required)
  { 
    path: 'login', 
    component: LoginComponent 
  },
  { 
    path: 'register', 
    component: RegisterComponent 
  },

  // Protected routes (authentication required)
  { 
    path: 'dashboard', 
    component: DashboardComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'assigned-tasks', 
    component: AssignedTasksComponent, 
    canActivate: [AuthGuard] 
  },
  { 
    path: 'history', 
    component: HistoryComponent, 
    canActivate: [AuthGuard] 
  },

  // Wildcard route for undefined paths
  { 
    path: '**', 
    redirectTo: '/dashboard' 
  }
];
```

### How It Works:
- **Route Guards**: `canActivate: [AuthGuard]` prevents unauthorized access
- **Path Matching**: `pathMatch: 'full'` ensures exact URL matching
- **Redirects**: Unauthenticated users redirected to login
- **Wildcard Route**: Catches undefined routes

### File: `src/app/core/guards/auth.guard.ts`
**Class Name**: `AuthGuard`
**Purpose**: Protect routes requiring authentication

```typescript
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';

@Injectable({ providedIn: 'root' })
export class AuthGuard {
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  /**
   * canActivate: Determines if route can be accessed
   * Returns true if authenticated, false otherwise
   */
  canActivate(): boolean {
    if (this.authStore.isAuthenticated()) {
      return true;  // Allow navigation
    }
    
    // Redirect to login if not authenticated
    this.router.navigate(['/login']);
    return false;   // Block navigation
  }
}
```

### Navigation in Components:

**File**: `src/app/core/components/navbar/navbar.component.ts`
**Class Name**: `NavbarComponent`

```typescript
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../../store/auth.store';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [RouterLink, RouterLinkActive],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <nav class="navbar">
      <div class="nav-brand">
        <span class="brand-icon">⚡</span>
        <span class="brand-text">TaskTracker</span>
      </div>
      <div class="nav-links">
        @if (authStore.isAuthenticated()) {
          <!-- routerLinkActive sets 'active' class when route matches -->
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/assigned-tasks" routerLinkActive="active">Assigned Tasks</a>
          <a routerLink="/history" routerLinkActive="active">History</a>
        }
      </div>
      <div class="nav-user">
        @if (authStore.isAuthenticated()) {
          <span class="user-chip">
            @if (authStore.isAdmin()) { <span class="role-badge admin">Admin</span> }
            @else { <span class="role-badge">User</span> }
            {{ authStore.displayName() }}
          </span>
          <button class="btn-logout" (click)="authService.logout()">Sign Out</button>
        }
      </div>
    </nav>
  `,
    styles: [`
    .navbar { 
      display: flex; 
      align-items: center; 
      gap: 1.5rem;
      padding: 0 2rem; 
      height: 60px;
      background: white; 
      border-bottom: 2px solid var(--border);
      position: sticky; 
      top: 0; 
      z-index: 100; 
    }
    .nav-brand { display: flex; align-items: center; gap: .5rem; margin-right: auto; }
    .brand-icon { font-size: 1.4rem; }
    .brand-text { 
      font-weight: 700; 
      font-size: 1.1rem; 
      color: var(--primary); 
      letter-spacing: -.5px; 
    }
    .nav-links { display: flex; gap: .5rem; }
    .nav-links a {
      padding: .4rem .9rem; 
      border-radius: 6px; 
      font-size: .875rem; 
      font-weight: 500;
      color: var(--text-secondary); 
      text-decoration: none; 
      transition: all .2s;
    }
    .nav-links a:hover, 
    .nav-links a.active {
      background: var(--primary-light); 
      color: var(--primary);
    }
    .nav-user { display: flex; align-items: center; gap: .75rem; }
    .user-chip { 
      display: flex; 
      align-items: center; 
      gap: .5rem; 
      font-size: .85rem; 
      color: var(--text-secondary); 
    }
    .role-badge {
      padding: .15rem .5rem; 
      border-radius: 4px; 
      font-size: .7rem; 
      font-weight: 700;
      background: var(--primary-light); 
      color: var(--primary); 
      text-transform: uppercase;
    }
    .role-badge.admin { 
      background: var(--warning-light); 
      color: var(--warning); 
    }
    .btn-logout {
      padding: .35rem .9rem; 
      border-radius: 6px; 
      border: 1px solid var(--border);
      background: white; 
      color: var(--text-secondary); 
      font-size: .8rem;
      cursor: pointer; 
      transition: all .2s;
    }
    .btn-logout:hover { 
      background: var(--danger-light); 
      color: var(--danger); 
      border-color: var(--danger); 
    }
  `],
})
export class NavbarComponent {
    readonly authStore = inject(AuthStore);
    readonly authService = inject(AuthService);
}
```

### How Navigation Works:
- `routerLink="/dashboard"` - Sets the route when link is clicked
- `routerLinkActive="active"` - Adds 'active' class to current route
- `authStore.isAuthenticated()` - Shows/hides links based on authentication status
- `authService.logout()` - Clears auth state and redirects to login

---

## 2. Signals & State Management

### Overview
Angular Signals provide reactive state management with automatic change detection and dependency tracking.

### File: `src/app/store/auth.store.ts`
**Class Name**: `AuthStore`
**Purpose**: Centralized authentication state management

```typescript
import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly router = inject(Router);

  // ── Private Signals (State) ─────────────────────────────────────────────
  private readonly token = signal<string | null>(null);
  private readonly user = signal<any | null>(null);
  private readonly loading = signal(false);
  private readonly error = signal<string | null>(null);

  // ── Public Computed Signals (Derived State) ─────────────────────────────
  /**
   * isAuthenticated: Computed signal that returns true if token exists
   * Automatically updates when token signal changes
   */
  readonly isAuthenticated = computed(() => !!this.token());

  /**
   * userId: Computed signal that returns user's ID
   * Returns null if user not loaded
   */
  readonly userId = computed(() => this.user()?.id ?? null);

  /**
   * displayName: Computed signal that returns username
   * Shows 'Guest' if no user is logged in
   */
  readonly displayName = computed(() => this.user()?.username ?? 'Guest');

  /**
   * isAdmin: Computed signal that checks if user has Admin role
   * Used for conditional rendering of admin-only features
   */
  readonly isAdmin = computed(() => this.user()?.role === 'Admin');

  // ── Effects (Side Effects) ──────────────────────────────────────────────
  /**
   * Effect: Persists token to localStorage whenever it changes
   * Enables automatic login on page refresh
   */
  constructor() {
    effect(() => {
      const t = this.token();
      if (t) {
        // Save token to localStorage
        localStorage.setItem('authToken', t);
      } else {
        // Clear token from localStorage
        localStorage.removeItem('authToken');
      }
    });
  }

  // ── Public Methods (State Mutations) ────────────────────────────────────

  /**
   * setToken: Updates authentication token
   * Used after successful login
   */
  setToken(token: string): void {
    this.token.set(token);
  }

  /**
   * setUser: Updates user information
   * Called after successful login/register
   */
  setUser(user: any): void {
    this.user.set(user);
  }

  /**
   * setLoading: Updates loading state
   * Used during API calls
   */
  setLoading(value: boolean): void {
    this.loading.set(value);
  }

  /**
   * setError: Updates error message
   * Shown to user when operations fail
   */
  setError(error: string | null): void {
    this.error.set(error);
  }

  /**
   * logout: Clears all auth state
   * Called when user clicks 'Sign Out'
   */
  logout(): void {
    this.token.set(null);
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  /**
   * initialize: Rehydrates state from localStorage
   * Called when app starts (in AppComponent.ngOnInit)
   */
  initialize(): void {
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
      this.token.set(savedToken);
      // In real app, you'd verify token validity with backend
    }
  }
}
```

### File: `src/app/store/task.store.ts`
**Class Name**: `TaskStore`
**Purpose**: Centralized task state management

```typescript
import { Injectable, signal, computed, inject } from '@angular/core';
import { Task, TaskFilter } from '../core/models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  // ── Private Signals (State) ─────────────────────────────────────────────
  
  /**
   * allTasks: Signal containing all tasks (for Admin view)
   */
  private readonly allTasks = signal<Task[]>([]);

  /**
   * myTasks: Signal containing user's created tasks
   */
  private readonly myTasks = signal<Task[]>([]);

  /**
   * assignedTasks: Signal containing tasks assigned to user
   */
  private readonly assignedTasks = signal<Task[]>([]);

  /**
   * isLoading: Signal for loading state during API calls
   */
  private readonly isLoading = signal(false);

  /**
   * filter: Signal containing current filter state
   */
  private readonly filter = signal<TaskFilter>({ 
    search: '', 
    status: 'All', 
    priority: 'All' 
  });

  /**
   * lastRefreshed: Signal tracking last refresh time
   * Used to show 'Last refreshed: HH:mm:ss' in UI
   */
  private readonly lastRefreshed = signal<Date | null>(null);

  // ── Public Readonly Signals ─────────────────────────────────────────────
  readonly isLoading$ = this.isLoading.asReadonly();
  readonly lastRefreshed$ = this.lastRefreshed.asReadonly();

  // ── Computed Signals (Filtered Data) ────────────────────────────────────

  /**
   * filteredAllTasks: Computed signal that returns filtered all tasks
   * Automatically updates when allTasks or filter changes
   */
  readonly filteredAllTasks = computed(() => this.filterTasks(this.allTasks()));

  /**
   * filteredMyTasks: Computed signal that returns filtered user's tasks
   * Automatically updates when myTasks or filter changes
   */
  readonly filteredMyTasks = computed(() => this.filterTasks(this.myTasks()));

  /**
   * myTaskStats: Computed signal calculating statistics for user's tasks
   * Automatically recalculates when myTasks changes
   */
  readonly myTaskStats = computed(() => {
    const tasks = this.myTasks();
    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'Pending').length,
      inProgress: tasks.filter(t => t.status === 'In Progress').length,
      completed: tasks.filter(t => t.status === 'Completed').length,
      highPriority: tasks.filter(t => t.priority === 'High').length,
    };
  });

  /**
   * assignedStats: Computed signal calculating statistics for assigned tasks
   */
  readonly assignedStats = computed(() => {
    const tasks = this.assignedTasks();
    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'Pending').length,
      inProgress: tasks.filter(t => t.status === 'In Progress').length,
      completed: tasks.filter(t => t.status === 'Completed').length,
    };
  });

  // ── Public Methods (State Mutations) ────────────────────────────────────

  /**
   * setAllTasks: Updates all tasks
   * Called after fetching tasks from backend
   */
  setAllTasks(tasks: Task[]): void {
    this.allTasks.set(tasks);
    this.lastRefreshed.set(new Date());
  }

  /**
   * setMyTasks: Updates user's created tasks
   * Automatically triggers UI updates via computed signals
   */
  setMyTasks(tasks: Task[]): void {
    this.myTasks.set(tasks);
    this.lastRefreshed.set(new Date());
  }

  /**
   * setAssignedTasks: Updates tasks assigned to user
   */
  setAssignedTasks(tasks: Task[]): void {
    this.assignedTasks.set(tasks);
    this.lastRefreshed.set(new Date());
  }

  /**
   * setLoading: Updates loading state
   * Shows/hides loading indicator in UI
   */
  setLoading(value: boolean): void {
    this.isLoading.set(value);
  }

  /**
   * setFilter: Updates filter state
   * Triggers recomputation of filtered tasks
   */
  setFilter(filter: Partial<TaskFilter>): void {
    this.filter.update(f => ({ ...f, ...filter }));
  }

  /**
   * resetFilter: Resets all filters to default
   */
  resetFilter(): void {
    this.filter.set({ search: '', status: 'All', priority: 'All' });
  }

  // ── Private Methods (Helper Functions) ──────────────────────────────────

  /**
   * filterTasks: Applies all active filters to tasks
   * Matches by search term, status, and priority
   */
  private filterTasks(tasks: Task[]): Task[] {
    const f = this.filter();
    return tasks.filter(t => {
      const statusMatch = f.status === 'All' || t.status === f.status;
      const priorityMatch = f.priority === 'All' || t.priority === f.priority;
      const searchMatch = !f.search || 
        t.title.toLowerCase().includes(f.search.toLowerCase()) ||
        t.description.toLowerCase().includes(f.search.toLowerCase());
      return statusMatch && priorityMatch && searchMatch;
    });
  }
}
```

### How Signals Work:

```typescript
// In a component:
readonly taskStore = inject(TaskStore);

// Template - automatically updates when store changes
<div>
  <!-- Total tasks (from computed signal) -->
  <p>Total: {{ taskStore.myTaskStats().total }}</p>
  
  <!-- Filtered tasks (recomputed when filter changes) -->
  @for (task of taskStore.filteredMyTasks(); track task.id) {
    <div>{{ task.title }}</div>
  }
</div>
```

---

## 3. Dependency Injection

### Overview
Angular's DI framework provides loose coupling, reusability, and testability.

### File: `src/app/core/services/auth.service.ts`
**Class Name**: `AuthService`
**Purpose**: Handle authentication API calls

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthStore } from '../../store/auth.store';
import { NotificationService } from './notification.service';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  role: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: { id: number; username: string; email: string; role: string };
}

@Injectable({ providedIn: 'root' })  // ← Singleton service in root injector
export class AuthService {
  // ── Inject Dependencies ─────────────────────────────────────────────────
  private readonly http = inject(HttpClient);
  private readonly authStore = inject(AuthStore);
  private readonly notificationService = inject(NotificationService);

  private readonly apiUrl = '/api/auth';

  /**
   * login: Authenticates user and updates store
   * Called from LoginComponent.onSubmit()
   */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        // Update auth store with received data
        this.authStore.setToken(response.token);
        this.authStore.setUser(response.user);
        this.notificationService.success(`Welcome back, ${response.user.username}!`);
      })
    );
  }

  /**
   * register: Creates new user account
   * Called from RegisterComponent.onSubmit()
   */
  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data).pipe(
      tap(response => {
        this.notificationService.success('Registration successful! Please log in.');
        // Auto-fill username in login form (optional enhancement)
      })
    );
  }

  /**
   * logout: Clears authentication state
   * Called from NavbarComponent or AuthGuard
   */
  logout(): void {
    this.authStore.logout();
    this.notificationService.info('Logged out successfully');
  }
}
```

### File: `src/app/core/services/task.service.ts`
**Class Name**: `TaskService`
**Purpose**: Handle task CRUD operations

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { TaskStore } from '../../store/task.store';
import { NotificationService } from './notification.service';
import { LoggingService } from './logging.service';
import { Task, TaskDto } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  // ── Inject Dependencies ─────────────────────────────────────────────────
  private readonly http = inject(HttpClient);
  private readonly taskStore = inject(TaskStore);
  private readonly notificationService = inject(NotificationService);
  private readonly loggingService = inject(LoggingService);

  private readonly apiUrl = '/api/tasks';

  /**
   * getAllTasks: Fetches all tasks (Admin only)
   * Updates store which triggers component updates via computed signals
   */
  getAllTasks(): Observable<Task[]> {
    this.taskStore.setLoading(true);
    return this.http.get<Task[]>(`${this.apiUrl}/all`).pipe(
      tap(tasks => {
        this.taskStore.setAllTasks(tasks);
        this.taskStore.setLoading(false);
        this.loggingService.success(`Loaded ${tasks.length} tasks`, 'Tasks');
      }),
      catchError(error => {
        this.taskStore.setLoading(false);
        this.loggingService.error('Failed to load tasks', 'Tasks', error.message);
        return throwError(() => error);
      })
    );
  }

  /**
   * getMyCreatedTasks: Fetches tasks created by current user
   */
  getMyCreatedTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.apiUrl}/created`).pipe(
      tap(tasks => {
        this.taskStore.setMyTasks(tasks);
        this.loggingService.success(`Loaded ${tasks.length} tasks`, 'Tasks');
      }),
      catchError(error => {
        this.loggingService.error('Failed to load created tasks', 'Tasks');
        return throwError(() => error);
      })
    );
  }

  /**
   * getAssignedTasks: Fetches tasks assigned to current user
   */
  getAssignedTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.apiUrl}/assigned`).pipe(
      tap(tasks => {
        this.taskStore.setAssignedTasks(tasks);
      }),
      catchError(error => {
        this.loggingService.error('Failed to load assigned tasks', 'Tasks');
        return throwError(() => error);
      })
    );
  }

  /**
   * createTask: Creates new task
   * After creation, refreshes task list automatically
   */
  createTask(task: TaskDto): Observable<Task> {
    return this.http.post<Task>(`${this.apiUrl}`, task).pipe(
      tap((createdTask) => {
        this.notificationService.success('Task created successfully!');
        this.loggingService.success('Task created', 'Tasks');
        // Refresh tasks to reflect new task
        this.getMyCreatedTasks().subscribe();
      }),
      catchError(error => {
        const errorMsg = error?.error?.message || 'Failed to create task';
        this.notificationService.error(errorMsg);
        this.loggingService.error('Task creation failed', 'Tasks', errorMsg);
        return throwError(() => error);
      })
    );
  }

  /**
   * updateStatus: Changes task status (Pending → In Progress → Completed)
   * Auto-refreshes task list
   */
  updateStatus(taskId: number, status: string): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/${taskId}/status`, { status }).pipe(
      tap(() => {
        this.notificationService.success(`Task status updated to ${status}`);
        this.getMyCreatedTasks().subscribe();
      }),
      catchError(error => {
        this.notificationService.error('Failed to update task status');
        return throwError(() => error);
      })
    );
  }

  /**
   * deleteTask: Deletes a task
   * Auto-refreshes task list
   */
  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.notificationService.success('Task deleted successfully');
        this.loggingService.success('Task deleted', 'Tasks');
        this.getMyCreatedTasks().subscribe();
      }),
      catchError(error => {
        this.notificationService.error('Failed to delete task');
        return throwError(() => error);
      })
    );
  }
}
```

### File: `src/app/core/services/notification.service.ts`
**Class Name**: `NotificationService`
**Purpose**: Manage in-app notifications

```typescript
import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: string;
  message: string;
  level: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  // ── State ───────────────────────────────────────────────────────────────
  private readonly notificationList = signal<Notification[]>([]);
  readonly notifications = this.notificationList.asReadonly();

  // ── Public Methods ──────────────────────────────────────────────────────

  /**
   * success: Shows success notification
   * Auto-dismisses after 5 seconds
   */
  success(message: string): void {
    this.add(message, 'success');
  }

  /**
   * error: Shows error notification
   * More prominent than success
   */
  error(message: string): void {
    this.add(message, 'error');
  }

  warning(message: string): void {
    this.add(message, 'warning');
  }

  info(message: string): void {
    this.add(message, 'info');
  }

  /**
   * dismiss: Manually removes a notification
   * Called when user clicks on toast
   */
  dismiss(id: string): void {
    this.notificationList.update(n => n.filter(item => item.id !== id));
  }

  // ── Private Methods ─────────────────────────────────────────────────────

  /**
   * add: Internal method to add notification
   * Auto-dismisses after 5 seconds
   */
  private add(message: string, level: Notification['level']): void {
    const id = Date.now().toString();
    this.notificationList.update(n => [
      ...n,
      { id, message, level }
    ]);

    // Auto-dismiss after 5 seconds
    setTimeout(() => this.dismiss(id), 5000);
  }
}
```

### File: `src/app/core/services/logging.service.ts`
**Class Name**: `LoggingService`
**Purpose**: Track activity logs for history page

```typescript
import { Injectable, signal } from '@angular/core';

export interface ActivityLog {
  id: string;
  timestamp: Date;
  message: string;
  category: 'Auth' | 'Tasks' | 'HTTP';
  level: 'success' | 'error' | 'warning' | 'info';
  details?: string;
}

interface LogOptions {
  category?: 'Auth' | 'Tasks' | 'HTTP';
  level?: 'success' | 'error' | 'warning' | 'info';
  details?: string;
}

@Injectable({ providedIn: 'root' })
export class LoggingService {
  // ── State ───────────────────────────────────────────────────────────────
  private readonly logList = signal<ActivityLog[]>([]);
  readonly logs = this.logList.asReadonly();
  readonly lastRefreshed = signal<Date | null>(null);

  // ── Configuration ───────────────────────────────────────────────────────
  private readonly STORAGE_KEY = 'app-logs';
  private readonly MAX_LOGS = 100;

  constructor() {
    this.loadFromStorage();
  }

  // ── Public Methods ──────────────────────────────────────────────────────

  /**
   * log: Generic log method
   * Stores log in state and persists to sessionStorage
   */
  log(message: string, options: LogOptions = {}): void {
    const log: ActivityLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      message,
      category: options.category || 'HTTP',
      level: options.level || 'info',
      details: options.details,
    };

    // Add new log and keep only MAX_LOGS most recent
    this.logList.update(logs => [log, ...logs].slice(0, this.MAX_LOGS));
    this.persistToStorage();
  }

  success(message: string, category?: string): void {
    this.log(message, { level: 'success', category: category as any });
  }

  error(message: string, category?: string, details?: string): void {
    this.log(message, { level: 'error', category: category as any, details });
  }

  warning(message: string, category?: string): void {
    this.log(message, { level: 'warning', category: category as any });
  }

  info(message: string, category?: string): void {
    this.log(message, { level: 'info', category: category as any });
  }

  /**
   * clear: Removes all logs
   * Called from History component "Clear History" button
   */
  clear(): void {
    this.logList.set([]);
    sessionStorage.removeItem(this.STORAGE_KEY);
  }

  // ── Private Methods ─────────────────────────────────────────────────────

  /**
   * persistToStorage: Saves logs to sessionStorage
   * Allows logs to persist across page refreshes
   */
  private persistToStorage(): void {
    sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.logs()));
    this.lastRefreshed.set(new Date());
  }

  /**
   * loadFromStorage: Restores logs from sessionStorage
   * Called during service initialization
   */
  private loadFromStorage(): void {
    const stored = sessionStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        const logs = JSON.parse(stored) as ActivityLog[];
        this.logList.set(logs);
      } catch (e) {
        console.error('Failed to load logs from storage', e);
      }
    }
  }
}
```

### How Dependency Injection Works:

```typescript
// In any component or service:
import { AuthService } from '../../services/auth.service';

@Component({ ... })
export class LoginComponent {
  // ← Angular injects AuthService automatically
  private readonly authService = inject(AuthService);
  
  onSubmit() {
    // Use injected service
    this.authService.login(credentials).subscribe({
      next: (response) => { /* handle success */ },
      error: (error) => { /* handle error */ }
    });
  }
}
```

---

## 4. Change Detection Strategy

### Overview
`ChangeDetectionStrategy.OnPush` optimizes performance by only checking for changes when inputs change or events occur.

### Implementation Pattern:

**File**: `src/app/features/dashboard/dashboard.component.ts`
**Class Name**: `DashboardComponent`

```typescript
import { ChangeDetectionStrategy, Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { TaskStore } from '../../store/task.store';
import { AuthStore } from '../../store/auth.store';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgClass, DatePipe, FormsModule],
  
  // ← OnPush optimization: Only check changes when:
  //   - Component inputs change
  //   - Events occur (click, submit, etc)
  //   - Signals/Observables emit
  changeDetection: ChangeDetectionStrategy.OnPush,
  
  template: `
    <div class="page">
      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-val">{{ taskStore.myTaskStats().total }}</div>
          <div class="stat-label">My Tasks</div>
        </div>
        <div class="stat-card pending">
          <div class="stat-val">{{ taskStore.myTaskStats().pending }}</div>
          <div class="stat-label">Pending</div>
        </div>
        <!-- More stats... -->
      </div>

      <!-- Task List -->
      @if (taskStore.isLoading$()) {
        <div class="loading">Loading tasks…</div>
      } @else if (tasks().length === 0) {
        <div class="empty-state">
          <p>No tasks found. Create your first task!</p>
        </div>
      } @else {
        <div class="task-list">
          @for (task of tasks(); track task.id) {
            <div class="task-card" [ngClass]="task.priority.toLowerCase()">
              <div class="task-header">
                <div class="task-title-row">
                  <input 
                    type="checkbox" 
                    [checked]="task.isCompleted"
                    (change)="toggleComplete(task)" 
                    class="task-check" 
                  />
                  <h4 [class.completed]="task.isCompleted">{{ task.title }}</h4>
                </div>
              </div>
              <p class="task-desc">{{ task.description }}</p>
              <div class="task-actions">
                <select 
                  class="status-select" 
                  [value]="task.status" 
                  (change)="changeStatus(task, $event)"
                >
                  @for (s of statuses; track s) { 
                    <option [value]="s">{{ s }}</option> 
                  }
                </select>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1200px; margin: 0 auto; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .stat-card { background: white; border: 1px solid var(--border); border-radius: 10px; padding: 1.25rem; text-align: center; }
    .stat-val { font-size: 2rem; font-weight: 700; color: var(--primary); }
    .task-list { display: flex; flex-direction: column; gap: 1rem; }
    .task-card { background: white; border: 1px solid var(--border); border-radius: 10px; padding: 1.25rem; border-left: 4px solid var(--border); }
  `],
})
export class DashboardComponent implements OnInit, OnDestroy {
  // ── Inject Services & Stores ────────────────────────────────────────────
  readonly taskStore = inject(TaskStore);
  readonly authStore = inject(AuthStore);
  private readonly taskService = inject(TaskService);

  // ── State ───────────────────────────────────────────────────────────────
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly statuses = ['Pending', 'In Progress', 'Completed'];

  newTask = { title: '', description: '', status: 'Pending', priority: 'Normal' };

  // ── Computed (Auto-updates UI when store changes) ────────────────────────
  tasks = () => this.authStore.isAdmin()
    ? this.taskStore.filteredAllTasks()
    : this.taskStore.filteredMyTasks();

  // ── Lifecycle Hooks ─────────────────────────────────────────────────────

  /**
   * ngOnInit: Load tasks when component initializes
   * Auto-refresh every 30 seconds for live updates
   */
  ngOnInit(): void {
    this.loadTasks();
    this.refreshInterval = setInterval(() => this.loadTasks(), 30_000);
  }

  /**
   * ngOnDestroy: Clean up to prevent memory leaks
   * Must cancel interval when component is destroyed
   */
  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  // ── Event Handlers ──────────────────────────────────────────────────────

  /**
   * createTask: Creates new task and updates store
   * OnPush triggers change detection when signal changes
   */
  createTask(): void {
    if (!this.newTask.title.trim()) {
      return;
    }

    this.saving.set(true);
    this.taskService.createTask(this.newTask).subscribe({
      complete: () => {
        // Reset form
        this.newTask = { title: '', description: '', status: 'Pending', priority: 'Normal' };
        this.showForm.set(false);
        this.saving.set(false);
        
        // UI automatically updates because:
        // 1. TaskService updates TaskStore
        // 2. TaskStore emits signal change
        // 3. OnPush detects signal change
        // 4. Component template re-renders
      },
      error: () => this.saving.set(false),
    });
  }

  /**
   * toggleComplete: Marks task as complete/incomplete
   * Optimistically updates UI via signal
   */
  toggleComplete(task: Task): void {
    const nextStatus = task.isCompleted ? 'Pending' : 'Completed';
    this.taskService.updateStatus(task.id, nextStatus).subscribe();
  }

  /**
   * changeStatus: Changes task status via dropdown
   */
  changeStatus(task: Task, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.taskService.updateStatus(task.id, status).subscribe();
  }

  // ── Private Methods ─────────────────────────────────────────────────────

  private loadTasks(): void {
    if (this.authStore.isAdmin()) {
      this.taskService.getAllTasks().subscribe();
    } else {
      this.taskService.getMyCreatedTasks().subscribe();
    }
  }

  private refreshInterval?: ReturnType<typeof setInterval>;
}
```

### Why OnPush is Better:

```typescript
// ❌ Without OnPush (Default Strategy)
// - Check for changes on EVERY event
// - Slower with large component trees
// - More CPU usage

// ✅ With OnPush
// - Only check when:
//   - Component inputs change
//   - Component events occur
//   - Signals/Observables emit
// - Better performance
// - Less CPU usage
```

---

## 5. Lifecycle Hooks (ngOnChanges)

### Overview
Lifecycle hooks respond to key events in component lifecycle.

### File: `src/app/features/assigned-tasks/assigned-tasks.component.ts`
**Class Name**: `AssignedTasksComponent`
**Purpose**: Demonstrates ngOnChanges to detect input changes

```typescript
import {
    ChangeDetectionStrategy, Component, Input, OnChanges,
    OnDestroy, OnInit, SimpleChanges, inject, signal,
} from '@angular/core';
import { NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { TaskStore } from '../../store/task.store';
import { AuthStore } from '../../store/auth.store';

/**
 * AssignedTasksComponent
 * Demonstrates lifecycle hooks:
 * - ngOnChanges: Detects when @Input() changes
 * - ngOnInit: Initialize component after inputs set
 * - ngOnDestroy: Cleanup resources
 */
@Component({
    selector: 'app-assigned-tasks',
    standalone: true,
    imports: [NgClass, DatePipe, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Assigned Tasks</h1>
          <p class="sub">Tasks that have been assigned to you</p>
        </div>
      </div>

      <!-- Change Log (shows ngOnChanges calls) -->
      @if (changeLog().length > 0) {
        <div class="change-log-box">
          <strong>ngOnChanges log:</strong>
          <ul>
            @for (entry of changeLog(); track $index) {
              <li>{{ entry }}</li>
            }
          </ul>
        </div>
      }

      <!-- Task Table -->
      @if (taskStore.isLoading$()) {
        <div class="loading">Loading assigned tasks…</div>
      } @else if (filteredTasks().length === 0) {
        <div class="empty-state">
          <p>No tasks assigned to you yet.</p>
        </div>
      } @else {
        <div class="task-table">
          <div class="table-header">
            <span>Title</span>
            <span>Status</span>
            <span>Due Date</span>
            <span>Actions</span>
          </div>
          @for (task of filteredTasks(); track task.id) {
            <div class="table-row" [ngClass]="{ completed: task.isCompleted }">
              <div class="col-title">
                <span [class.strikethrough]="task.isCompleted">{{ task.title }}</span>
              </div>
              <div>
                <span class="badge" [ngClass]="task.status.toLowerCase()">{{ task.status }}</span>
              </div>
              <div class="col-date">
                @if (task.dueDate) {
                  <span [class.overdue]="isOverdue(task.dueDate)">
                    {{ task.dueDate | date:'mediumDate' }}
                  </span>
                } @else {
                  <span>—</span>
                }
              </div>
              <div class="col-actions">
                <select 
                  class="status-select" 
                  [value]="task.status" 
                  (change)="changeStatus(task, $event)"
                >
                  @for (s of statuses; track s) { 
                    <option [value]="s">{{ s }}</option> 
                  }
                </select>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
    styles: [`
    .page { padding: 2rem; max-width: 1200px; margin: 0 auto; }
    .change-log-box { 
      background: #f0f0f0; 
      border: 1px solid #ddd; 
      border-radius: 8px; 
      padding: 1rem; 
      margin-bottom: 1.5rem; 
      font-size: 0.8rem; 
    }
    .change-log-box ul { margin: 0.5rem 0 0 1rem; padding: 0; }
    .task-table { background: white; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .table-header { display: grid; grid-template-columns: 2fr 1fr 1fr 1.2fr; gap: 1rem; padding: 0.85rem 1.25rem; background: var(--surface); font-weight: 700; text-transform: uppercase; }
    .table-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1.2fr; gap: 1rem; padding: 1rem 1.25rem; border-top: 1px solid var(--border); align-items: center; }
  `],
})
export class AssignedTasksComponent implements OnInit, OnChanges, OnDestroy {
  // ── Inject Services & Stores ────────────────────────────────────────────
  readonly taskStore = inject(TaskStore);
  readonly authStore = inject(AuthStore);
  private readonly taskService = inject(TaskService);

  // ── @Input Properties ───────────────────────────────────────────────────
  /**
   * @Input() userId: Passed from parent component
   * When parent changes this, ngOnChanges is called
   * Example: <app-assigned-tasks [userId]="currentUserId" />
   */
  @Input() userId?: number;

  // ── State ───────────────────────────────────────────────────────────────
  readonly changeLog = signal<string[]>([]);
  readonly statuses = ['Pending', 'In Progress', 'Completed'];
  filterSearch = '';
  filterStatus = 'All';

  // ── Computed (Filtered tasks) ───────────────────────────────────────────
  filteredTasks = () => this.taskStore.assignedTasks().filter(t => {
    const sq = this.filterSearch.toLowerCase();
    const statusOk = this.filterStatus === 'All' || t.status === this.filterStatus;
    const searchOk = !sq || t.title.toLowerCase().includes(sq);
    return statusOk && searchOk;
  });

  // ── Lifecycle Hooks ─────────────────────────────────────────────────────

  /**
   * ngOnInit: Initialize component
   * Called once after Angular initializes all component properties
   */
  ngOnInit(): void {
    console.log('✅ ngOnInit called');
    this.loadTasks();
  }

  /**
   * ngOnChanges: Detect changes to @Input properties
   * Called when Angular sets data-bound input properties
   * Especially useful when parent passes dynamic data
   */
  ngOnChanges(changes: SimpleChanges): void {
    console.log('🔄 ngOnChanges called', changes);
    
    // Log all property changes
    Object.keys(changes).forEach(key => {
      const change = changes[key];
      const prevValue = change.previousValue;
      const currValue = change.currentValue;
      const isFirstChange = change.firstChange;

      const logEntry = isFirstChange
        ? `${key}: initialized to ${currValue}`
        : `${key}: changed from ${prevValue} to ${currValue}`;

      this.changeLog.update(log => [...log, logEntry]);
      console.log(logEntry);
    });

    // If userId changed (not first change), reload tasks
    if (changes['userId'] && !changes['userId'].firstChange) {
      console.log('📋 User ID changed, reloading tasks...');
      this.loadTasks();
    }
  }

  /**
   * ngOnDestroy: Cleanup when component is destroyed
   * Called when Angular destroys the directive/component
   * Use for unsubscribing from observables, timers, etc.
   */
  ngOnDestroy(): void {
    console.log('❌ ngOnDestroy called - Component destroyed');
    // Cleanup code here if needed
  }

  // ── Event Handlers ──────────────────────────────────────────────────────

  changeStatus(task: Task, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.taskService.updateStatus(task.id, status).subscribe();
  }

  isOverdue(dueDate: string): boolean {
    return new Date(dueDate) < new Date();
  }

  // ── Private Methods ─────────────────────────────────────────────────────

  private loadTasks(): void {
    this.taskService.getAssignedTasks().subscribe();
  }
}
```

### Lifecycle Hook Sequence:

```
1. Constructor() → Service/Store initialization
                ↓
2. ngOnChanges() → @Input properties detected
                ↓
3. ngOnInit() → After component initialization
                ↓
4. ngAfterViewInit() → After view initialized
                ↓
5. ngOnDestroy() → Component destruction
```

---

## 6. Forms & Validation

### File: `src/app/features/auth/login/login.component.ts`
**Class Name**: `LoginComponent`
**Purpose**: Demonstrate reactive forms with validation

```typescript
import {
  ChangeDetectionStrategy, Component, inject, signal,
} from '@angular/core';
import {
  FormBuilder, ReactiveFormsModule, Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthStore } from '../../../store/auth.store';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="auth-icon">⚡</div>
          <h1>Welcome Back</h1>
          <p>Sign in to your Task Tracker account</p>
        </div>

        <!-- Error Message -->
        @if (errorMsg()) {
          <div class="alert-error">{{ errorMsg() }}</div>
        }

        <!-- Login Form -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form" novalidate>
          
          <!-- Username Field -->
          <div class="form-group">
            <label for="username">Username</label>
            <input 
              id="username" 
              type="text" 
              formControlName="username"
              placeholder="Enter your username" 
              [class.invalid]="isInvalid('username')" 
            />
            <!-- Show error message if field is invalid and touched -->
            @if (isInvalid('username')) {
              <span class="field-error">Username is required.</span>
            }
          </div>

          <!-- Password Field -->
          <div class="form-group">
            <label for="password">Password</label>
            <input 
              id="password" 
              [type]="showPwd() ? 'text' : 'password'"
              formControlName="password" 
              placeholder="Enter your password"
              [class.invalid]="isInvalid('password')" 
            />
            <!-- Toggle password visibility -->
            <button 
              type="button" 
              class="pwd-toggle" 
              (click)="showPwd.set(!showPwd())"
            >
              {{ showPwd() ? '🙈' : '👁' }}
            </button>
            <!-- Show error message -->
            @if (isInvalid('password')) {
              <span class="field-error">
                @if (form.get('password')?.errors?.['required']) { 
                  Password is required. 
                }
                @else { 
                  Minimum 6 characters. 
                }
              </span>
            }
          </div>

          <!-- Submit Button -->
          <button 
            type="submit" 
            class="btn-primary" 
            [disabled]="loading()"
          >
            {{ loading() ? 'Signing in…' : 'Sign In' }}
          </button>
        </form>

        <!-- Link to Register -->
        <p class="auth-link">
          No account? 
          <a routerLink="/register">Register here</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper { 
      min-height: 100vh; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); 
      padding: 2rem; 
    }
    .auth-card { 
      width: 100%; 
      max-width: 420px; 
      background: white; 
      border: 1px solid var(--border); 
      border-radius: 16px; 
      padding: 2.5rem; 
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1); 
    }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-icon { font-size: 2.5rem; margin-bottom: 0.75rem; }
    .auth-header h1 { 
      font-size: 1.6rem; 
      font-weight: 700; 
      margin: 0 0 0.4rem; 
      color: var(--text-primary); 
    }
    .auth-header p { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }
    .alert-error { 
      background: var(--danger-light); 
      border: 1px solid var(--danger); 
      color: var(--danger); 
      padding: 0.75rem 1rem; 
      border-radius: 8px; 
      font-size: 0.875rem; 
      margin-bottom: 1.25rem; 
    }
    .auth-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; position: relative; }
    label { font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); }
    input { 
      padding: 0.7rem 1rem; 
      border-radius: 8px; 
      border: 1px solid var(--border); 
      background: var(--surface); 
      color: var(--text-primary); 
      font-size: 0.9rem; 
      outline: none; 
      transition: border 0.2s; 
    }
    input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    input.invalid { border-color: var(--danger); }
    .field-error { color: var(--danger); font-size: 0.78rem; }
    .pwd-toggle { 
      position: absolute; 
      right: 0.75rem; 
      bottom: 1.8rem; 
      background: none; 
      border: none; 
      cursor: pointer; 
      font-size: 1rem; 
    }
    .btn-primary { 
      margin-top: 0.5rem; 
      padding: 0.8rem; 
      border-radius: 8px; 
      border: none; 
      background: var(--primary); 
      color: #fff; 
      font-size: 1rem; 
      font-weight: 600; 
      cursor: pointer; 
      transition: all 0.2s; 
    }
    .btn-primary:hover { 
      background: var(--primary-hover); 
      transform: translateY(-1px); 
      box-shadow: 0 4px 12px rgba(230, 126, 34, 0.3); 
    }
    .btn-primary:disabled { 
      opacity: 0.5; 
      cursor: not-allowed; 
      transform: none; 
    }
    .auth-link { 
      text-align: center; 
      margin-top: 1.5rem; 
      font-size: 0.875rem; 
      color: var(--text-secondary); 
    }
    .auth-link a { 
      color: var(--primary); 
      font-weight: 600; 
      text-decoration: none; 
    }
  `],
})
export class LoginComponent {
  // ── Inject Dependencies ─────────────────────────────────────────────────
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  readonly authStore = inject(AuthStore);

  // ── State ───────────────────────────────────────────────────────────────
  readonly showPwd = signal(false);
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  // ── Form Definition ─────────────────────────────────────────────────────
  /**
   * form: Reactive form group with validators
   * - username: Required field
   * - password: Required + minimum 6 characters
   */
  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  // ── Methods ─────────────────────────────────────────────────────────────

  /**
   * isInvalid: Checks if field is invalid and touched
   * Only shows error messages for fields user has interacted with
   */
  isInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control?.invalid && control.touched);
  }

  /**
   * onSubmit: Handles form submission
   * Validates form before sending to server
   */
  onSubmit(): void {
    // Mark all fields as touched to show validation errors
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');

    // Call auth service
    this.authService.login(this.form.getRawValue() as any).subscribe({
      error: (e) => {
        // Show error message to user
        this.errorMsg.set(e?.error?.message ?? 'Login failed. Please check your credentials.');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
```

### File: `src/app/features/auth/register/register.component.ts`
**Class Name**: `RegisterComponent`
**Purpose**: Demonstrate custom form validators

```typescript
import {
    ChangeDetectionStrategy, Component, inject, signal,
} from '@angular/core';
import {
    FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

/**
 * Custom validator: Checks if password and confirm password match
 */
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const pw = control.get('password')?.value;
    const cpw = control.get('confirmPassword')?.value;
    return pw && cpw && pw !== cpw ? { passwordMismatch: true } : null;
}

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [ReactiveFormsModule, RouterLink],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="auth-icon">🚀</div>
          <h1>Create Account</h1>
          <p>Join Task Tracker today</p>
        </div>

        @if (errorMsg()) {
          <div class="alert-error">{{ errorMsg() }}</div>
        }
        @if (successMsg()) {
          <div class="alert-success">{{ successMsg() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form" novalidate>

          <!-- Username -->
          <div class="form-group">
            <label for="username">Username</label>
            <input 
              id="username" 
              formControlName="username" 
              type="text"
              placeholder="Choose a username" 
              [class.invalid]="isInvalid('username')" 
            />
            @if (isInvalid('username')) {
              <span class="field-error">
                @if (form.get('username')?.errors?.['required']) { 
                  Username is required. 
                }
                @else { 
                  Min 3, max 30 characters. 
                }
              </span>
            }
          </div>

          <!-- Email -->
          <div class="form-group">
            <label for="email">Email</label>
            <input 
              id="email" 
              formControlName="email" 
              type="email"
              placeholder="Your email address" 
              [class.invalid]="isInvalid('email')" 
            />
            @if (isInvalid('email')) {
              <span class="field-error">Valid email is required.</span>
            }
          </div>

          <!-- Role -->
          <div class="form-group">
            <label for="role">Role</label>
            <select id="role" formControlName="role">
              <option value="User">User</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <!-- Password -->
          <div class="form-group">
            <label for="password">Password</label>
            <input 
              id="password" 
              formControlName="password" 
              type="password"
              placeholder="Min 6 characters" 
              [class.invalid]="isInvalid('password')" 
            />
            @if (isInvalid('password')) {
              <span class="field-error">
                @if (form.get('password')?.errors?.['required']) { 
                  Password is required. 
                }
                @else { 
                  Min 6 characters. 
                }
              </span>
            }
          </div>

          <!-- Confirm Password -->
          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <input 
              id="confirmPassword" 
              formControlName="confirmPassword" 
              type="password"
              placeholder="Repeat your password"
              [class.invalid]="isInvalid('confirmPassword') || form.errors?.['passwordMismatch']" 
            />
            @if (form.errors?.['passwordMismatch'] && form.get('confirmPassword')?.touched) {
              <span class="field-error">Passwords do not match.</span>
            }
          </div>

          <!-- Submit -->
          <button 
            type="submit" 
            class="btn-primary" 
            [disabled]="loading()"
          >
            {{ loading() ? 'Creating account…' : 'Create Account' }}
          </button>
        </form>

        <p class="auth-link">
          Already have an account? 
          <a routerLink="/login">Sign in</a>
        </p>
      </div>
    </div>
  `,
    styles: [`
    /* Similar to login component styles */
    .auth-wrapper { 
      min-height: 100vh; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); 
      padding: 2rem; 
    }
    .auth-card { 
      width: 100%; 
      max-width: 440px; 
      background: white; 
      border: 1px solid var(--border); 
      border-radius: 16px; 
      padding: 2.5rem; 
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1); 
    }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    label { font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); }
    input, select { 
      padding: 0.7rem 1rem; 
      border-radius: 8px; 
      border: 1px solid var(--border); 
      background: var(--surface); 
      color: var(--text-primary); 
      font-size: 0.9rem; 
      outline: none; 
      transition: all 0.2s; 
    }
    input:focus, select:focus { 
      border-color: var(--primary); 
      box-shadow: 0 0 0 3px var(--primary-light); 
    }
    input.invalid { border-color: var(--danger); }
    .field-error { color: var(--danger); font-size: 0.78rem; }
    .btn-primary { 
      margin-top: 0.5rem; 
      padding: 0.8rem; 
      border-radius: 8px; 
      border: none; 
      background: var(--primary); 
      color: #fff; 
      font-size: 1rem; 
      font-weight: 600; 
      cursor: pointer; 
      transition: all 0.2s; 
    }
    .btn-primary:hover { 
      background: var(--primary-hover); 
      transform: translateY(-1px); 
      box-shadow: 0 4px 12px rgba(230, 126, 34, 0.3); 
    }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
  `],
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly successMsg = signal('');

  // ── Form with Custom Validator ──────────────────────────────────────────
  /**
   * Form group with:
   * - Field-level validators (required, email, minLength, etc.)
   * - Form-level validator (passwordMatchValidator)
   */
  form = this.fb.group(
    {
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['User'],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator }  // ← Form-level validator
  );

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');

    // Remove confirmPassword before sending to API
    const { confirmPassword, ...payload } = this.form.getRawValue();

    this.authService.register(payload as any).subscribe({
      error: (e) => {
        this.errorMsg.set(e?.error?.message ?? 'Registration failed. Please try again.');
        this.loading.set(false);
      },
      complete: () => {
        this.successMsg.set('Registration successful! You can now log in.');
        this.form.reset();
        this.loading.set(false);
      },
    });
  }
}
```

---

## 7. Error Handling & Logging

### File: `src/app/core/components/notification-toast/notification-toast.component.ts`
**Class Name**: `NotificationToastComponent`
**Purpose**: Display error/success messages to user

```typescript
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { NotificationService } from '../../services/notification.service';

@Component({
    selector: 'app-notification-toast',
    standalone: true,
    imports: [NgClass],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="toast-container">
      @for (n of notificationService.notifications(); track n.id) {
        <div 
          class="toast" 
          [ngClass]="n.level" 
          (click)="notificationService.dismiss(n.id)"
        >
          <span class="toast-icon">{{ icon(n.level) }}</span>
          <span class="toast-msg">{{ n.message }}</span>
          <button class="toast-close">✕</button>
        </div>
      }
    </div>
  `,
    styles: [`
    .toast-container {
      position: fixed; 
      bottom: 1.5rem; 
      right: 1.5rem;
      z-index: 9999; 
      display: flex; 
      flex-direction: column; 
      gap: 0.6rem; 
      max-width: 360px;
    }
    .toast {
      display: flex; 
      align-items: center; 
      gap: 0.75rem;
      padding: 0.85rem 1rem; 
      border-radius: 10px; 
      border: 1px solid transparent;
      cursor: pointer;
      animation: slideIn 0.3s ease; 
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      background: white;
    }
    @keyframes slideIn { 
      from { transform: translateX(120%); opacity: 0; } 
      to { transform: none; opacity: 1; } 
    }
    .toast.success { background: var(--success-light); border-color: var(--success); color: var(--success); }
    .toast.error   { background: var(--danger-light);  border-color: var(--danger);  color: var(--danger); }
    .toast.warning { background: var(--warning-light); border-color: var(--warning); color: var(--warning); }
    .toast.info    { background: var(--info-light);    border-color: var(--info);    color: var(--info); }
    .toast-icon  { font-size: 1rem; }
    .toast-msg   { flex: 1; font-size: 0.875rem; font-weight: 500; }
    .toast-close { background: none; border: none; cursor: pointer; opacity: 0.6; color: inherit; font-size: 0.8rem; }
  `],
})
export class NotificationToastComponent {
    readonly notificationService = inject(NotificationService);

    icon(level: string): string {
        return { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' }[level] ?? '•';
    }
}
```

### File: `src/app/features/history/history.component.ts`
**Class Name**: `HistoryComponent`
**Purpose**: Display activity logs

```typescript
import {
    ChangeDetectionStrategy, Component, OnInit, inject, signal, computed,
} from '@angular/core';
import { NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoggingService, ActivityLog } from '../../core/services/logging.service';

type CategoryFilter = 'All' | 'Auth' | 'Tasks' | 'HTTP';
type LogLevel = 'success' | 'error' | 'warning' | 'info';

@Component({
    selector: 'app-history',
    standalone: true,
    imports: [NgClass, DatePipe, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Activity History</h1>
          <p class="sub">Client-side event log for all API calls and actions</p>
        </div>
        <button class="btn-clear" (click)="clearLogs()">🗑 Clear History</button>
      </div>

      <!-- Summary Badges -->
      <div class="summary-row">
        @for (lvl of levels; track lvl) {
          <div class="summary-chip" [ngClass]="lvl">
            {{ countByLevel(lvl) }} {{ lvl }}
          </div>
        }
      </div>

      <!-- Filters -->
      <div class="filters">
        <input 
          [(ngModel)]="filterText" 
          placeholder="🔍 Search log…" 
          class="filter-input" 
        />
        <select [(ngModel)]="filterCategory">
          <option value="All">All Categories</option>
          @for (c of categories; track c) { 
            <option [value]="c">{{ c }}</option> 
          }
        </select>
        <select [(ngModel)]="filterLevel">
          <option value="All">All Levels</option>
          @for (l of levels; track l) { 
            <option [value]="l">{{ l }}</option> 
          }
        </select>
      </div>

      <!-- Log List -->
      @if (filteredLogs().length === 0) {
        <div class="empty-state">
          <div class="empty-icon">📜</div>
          <p>No log entries yet. Start using the app to generate history.</p>
        </div>
      } @else {
        <div class="log-list">
          @for (log of filteredLogs(); track log.id) {
            <div class="log-entry" [ngClass]="log.level">
              <div class="log-left">
                <span class="log-icon">{{ icon(log.level) }}</span>
                <div class="log-body">
                  <div class="log-msg">{{ log.message }}</div>
                  @if (log.details) { 
                    <div class="log-details">{{ log.details }}</div> 
                  }
                </div>
              </div>
              <div class="log-right">
                <span class="log-badge">{{ log.category }}</span>
                <span class="log-time">{{ log.timestamp | date:'HH:mm:ss' }}</span>
                <span class="log-date">{{ log.timestamp | date:'mediumDate' }}</span>
              </div>
            </div>
          }
        </div>
        <p class="log-footer">
          Showing {{ filteredLogs().length }} of {{ loggingService.logs().length }} entries
        </p>
      }
    </div>
  `,
    styles: [`
    .page { padding: 2rem; max-width: 1000px; margin: 0 auto; background: var(--bg); min-height: calc(100vh - 60px); }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.5rem; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; margin: 0 0 0.25rem; color: var(--text-primary); }
    .sub { color: var(--text-secondary); font-size: 0.875rem; margin: 0; }
    .btn-clear { 
      padding: 0.4rem 1rem; 
      border-radius: 7px; 
      border: 1px solid var(--danger); 
      color: var(--danger); 
      background: white; 
      cursor: pointer; 
      font-size: 0.85rem; 
      transition: all 0.2s; 
    }
    .btn-clear:hover { background: var(--danger-light); }
    .summary-row { display: flex; gap: 0.75rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
    .summary-chip { 
      padding: 0.3rem 0.9rem; 
      border-radius: 20px; 
      font-size: 0.78rem; 
      font-weight: 700; 
      text-transform: uppercase; 
      cursor: default; 
    }
    .summary-chip.success { background: var(--success-light); color: var(--success); }
    .summary-chip.error   { background: var(--danger-light);  color: var(--danger); }
    .summary-chip.warning { background: var(--warning-light); color: var(--warning); }
    .summary-chip.info    { background: var(--info-light);    color: var(--info); }
    .filters { display: flex; gap: 0.75rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .filter-input { 
      flex: 1; 
      min-width: 180px; 
      padding: 0.55rem 1rem; 
      border-radius: 8px; 
      border: 1px solid var(--border); 
      background: white; 
      color: var(--text-primary); 
      transition: all 0.2s; 
    }
    .filter-input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    .filters select { 
      padding: 0.55rem 0.9rem; 
      border-radius: 8px; 
      border: 1px solid var(--border); 
      background: white; 
      color: var(--text-primary); 
    }
    .log-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .log-entry { 
      display: flex; 
      align-items: flex-start; 
      justify-content: space-between; 
      gap: 1rem; 
      padding: 0.85rem 1.1rem; 
      border-radius: 10px; 
      border: 1px solid transparent; 
      background: white; 
    }
    .log-entry.success { border-left: 4px solid var(--success); }
    .log-entry.error   { border-left: 4px solid var(--danger); }
    .log-entry.warning { border-left: 4px solid var(--warning); }
    .log-entry.info    { border-left: 4px solid var(--info); }
    .log-left { display: flex; align-items: flex-start; gap: 0.75rem; flex: 1; }
    .log-icon { font-size: 1rem; flex-shrink: 0; margin-top: 0.1rem; }
    .log-msg { font-size: 0.875rem; font-weight: 500; color: var(--text-primary); }
    .log-details { font-size: 0.78rem; color: var(--text-secondary); margin-top: 0.2rem; }
    .log-right { display: flex; flex-direction: column; align-items: flex-end; gap: 0.2rem; flex-shrink: 0; }
    .log-badge { 
      padding: 0.15rem 0.5rem; 
      border-radius: 4px; 
      font-size: 0.68rem; 
      font-weight: 700; 
      background: var(--surface); 
      color: var(--text-secondary); 
      text-transform: uppercase; 
    }
    .log-time { font-size: 0.78rem; color: var(--text-secondary); font-variant-numeric: tabular-nums; }
    .log-date { font-size: 0.7rem; color: var(--text-muted); }
    .log-footer { text-align: center; margin-top: 1rem; font-size: 0.8rem; color: var(--text-muted); }
  `],
})
export class HistoryComponent implements OnInit {
    readonly loggingService = inject(LoggingService);

    readonly levels: LogLevel[] = ['success', 'info', 'warning', 'error'];
    readonly categories: CategoryFilter[] = ['Auth', 'Tasks', 'HTTP'];

    filterText = '';
    filterCategory = 'All';
    filterLevel = 'All';

    /**
     * filteredLogs: Computed signal that filters logs by:
     * - Search text
     * - Category
     * - Log level
     */
    readonly filteredLogs = computed(() => {
        const logs = this.loggingService.logs();
        const q = this.filterText.toLowerCase();
        return logs.filter(l => {
            const catOk = this.filterCategory === 'All' || l.category === this.filterCategory;
            const lvlOk = this.filterLevel === 'All' || l.level === this.filterLevel;
            const textOk = !q || 
              l.message.toLowerCase().includes(q) || 
              l.category.toLowerCase().includes(q);
            return catOk && lvlOk && textOk;
        });
    });

    ngOnInit(): void {
        // Logs are already loaded from sessionStorage by LoggingService
    }

    countByLevel(level: string): number {
        return this.loggingService.logs().filter(l => l.level === level).length;
    }

    icon(level: LogLevel): string {
        return { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' }[level];
    }

    clearLogs(): void {
        if (confirm('Clear all log history?')) {
            this.loggingService.clear();
        }
    }
}
```

---

## 8. Pipes & Filtering

### Built-in Pipes

**File**: `src/app/features/assigned-tasks/assigned-tasks.component.ts`

```typescript
// Date formatting pipe
<span>{{ task.createdAt | date:'mediumDate' }}</span>

// Conditional display
@if (task.dueDate) {
  <span [class.overdue]="isOverdue(task.dueDate)">
    {{ task.dueDate | date:'mediumDate' }}
  </span>
} @else {
  <span>—</span>
}
```

### Custom Filtering Logic

**File**: `src/app/features/dashboard/dashboard.component.ts`

```typescript
export class DashboardComponent {
  filterSearch = '';
  filterStatus = 'All';
  filterPriority = 'All';

  /**
   * Automatic filtering via store's computed signal
   * Store handles all filtering logic
   */
  tasks = () => this.authStore.isAdmin()
    ? this.taskStore.filteredAllTasks()  // Auto-filtered
    : this.taskStore.filteredMyTasks();  // Auto-filtered

  /**
   * resetFilters: Clears all active filters
   * Triggers recomputation of filtered tasks
   */
  resetFilters(): void {
    this.filterSearch = '';
    this.filterStatus = 'All';
    this.filterPriority = 'All';
    this.taskStore.resetFilter();
  }
}
```

### Filtering in AssignedTasks

```typescript
filteredTasks = () => this.taskStore.assignedTasks().filter(t => {
  const sq = this.filterSearch.toLowerCase();
  const statusOk = this.filterStatus === 'All' || t.status === this.filterStatus;
  const searchOk = !sq || 
    t.title.toLowerCase().includes(sq) || 
    t.description.toLowerCase().includes(sq);
  return statusOk && searchOk;
});
```

---

## 9. Data Sharing Between Components

### Scenario: Admin Creates Task → User Dashboard Auto-Updates

**File**: `src/app/core/services/task.service.ts`

```typescript
/**
 * CREATE TASK FLOW:
 * 1. Admin clicks "Create Task"
 * 2. DashboardComponent.createTask() calls TaskService
 * 3. TaskService sends request to backend
 * 4. On success, TaskService updates TaskStore
 * 5. TaskStore emits signal change
 * 6. All subscribed components detect change
 * 7. Components automatically re-render with new task
 */

createTask(task: TaskDto): Observable<Task> {
  return this.http.post<Task>(`${this.apiUrl}`, task).pipe(
    tap((createdTask) => {
      // 1. Update store immediately
      const currentMyTasks = this.taskStore.myTasks$();
      this.taskStore.setMyTasks([...currentMyTasks, createdTask]);

      // 2. Refresh all tasks (for admin)
      this.getAllTasks().subscribe();

      // 3. Show success notification
      this.notificationService.success('Task created!');
      this.loggingService.success('Task created', 'Tasks');
    }),
    catchError(error => {
      this.notificationService.error('Failed to create task');
      this.loggingService.error('Creation failed', 'Tasks', error.message);
      return throwError(() => error);
    })
  );
}
```

**Admin Dashboard** (Creates task):
```typescript
// File: src/app/features/dashboard/dashboard.component.ts

createTask(): void {
  if (!this.newTask.title.trim()) return;

  this.saving.set(true);
  
  // Call service to create task
  this.taskService.createTask(this.newTask).subscribe({
    complete: () => {
      // Service automatically updated TaskStore
      // TaskStore emitted signal change
      // Component detects change via OnPush
      // Task automatically appears in list via tasks() computed signal
      
      this.newTask = { title: '', description: '', status: 'Pending', priority: 'Normal' };
      this.showForm.set(false);
      this.saving.set(false);
    },
    error: () => this.saving.set(false),
  });
}
```

**Regular User Dashboard** (Auto-receives update):
```typescript
// File: src/app/features/assigned-tasks/assigned-tasks.component.ts

export class AssignedTasksComponent implements OnInit {
  readonly taskStore = inject(TaskStore);

  ngOnInit(): void {
    // Load assigned tasks
    this.taskService.getAssignedTasks().subscribe();
    
    // Auto-refresh every 30 seconds
    // When TaskStore updates, computed filteredTasks() auto-recalculates
    // Component automatically re-renders with new data
    setInterval(() => this.loadTasks(), 30_000);
  }

  filteredTasks = () => this.taskStore.assignedTasks().filter(t => {
    // This computed signal automatically updates when
    // taskStore.assignedTasks() changes
    return this.filterStatus === 'All' || t.status === this.filterStatus;
  });
}
```

### Data Flow Diagram:

```
Admin Dashboard
  (creates task)
         ↓
  TaskService.createTask()
         ↓
  HTTP POST /api/tasks
         ↓
  Backend saves task
         ↓
  Response returned
         ↓
  TaskService.tap()
  - Updates TaskStore
  - Calls getAllTasks()
         ↓
  TaskStore signal changes
  - allTasks updated
  - myTasks updated (if admin)
         ↓
  OnPush Change Detection triggered
  - Dashboard.tasks() recomputed
  - UI automatically re-renders
         ↓
  User Dashboard
  (via auto-refresh)
  - Detects new task
  - AssignedTasks.filteredTasks() updated
  - UI shows new task

✅ Data synchronized automatically!
```

---

## 10. Component Architecture

### Root Component

**File**: `src/app/app.component.ts`
**Class Name**: `AppComponent`

```typescript
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthStore } from './store/auth.store';
import { NavbarComponent } from './core/components/navbar/navbar.component';
import { NotificationToastComponent } from './core/components/notification-toast/notification-toast.component';

/**
 * Root Application Component
 * - Provides global layout (navbar, router outlet, notifications)
 * - Initializes auth state on app startup
 */
@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, NavbarComponent, NotificationToastComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <!-- Sticky navbar with navigation -->
    <app-navbar />
    
    <!-- Main content area (changes based on current route) -->
    <main class="main-content">
      <router-outlet />
    </main>
    
    <!-- Global notification toasts -->
    <app-notification-toast />
  `,
    styles: [`
    :host { 
      display: flex; 
      flex-direction: column; 
      min-height: 100vh; 
    }
    .main-content { 
      flex: 1;  
      /* Takes remaining space after navbar */
    }
  `],
})
export class AppComponent implements OnInit {
    private readonly authStore = inject(AuthStore);

    /**
     * ngOnInit: Rehydrate auth state from localStorage
     * Allows users to stay logged in after page refresh
     */
    ngOnInit(): void {
        this.authStore.initialize();
    }
}
```

### Standalone Components Pattern

```typescript
// All components are standalone (no NgModule needed)
@Component({
  selector: 'app-login',
  standalone: true,        // ← Standalone component
  imports: [              // ← Explicit imports instead of NgModule
    ReactiveFormsModule,
    RouterLink,
    ...
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `...`,
  styles: [`...`],
})
export class LoginComponent { }
```

---

## 11. User Dashboard

### Complete Dashboard Implementation

**File**: `src/app/features/dashboard/dashboard.component.ts`
**Class Name**: `DashboardComponent`

```typescript
/**
 * DASHBOARD FEATURES:
 * ✅ User dashboard to manage tasks
 * ✅ Create, read, update, delete tasks
 * ✅ Filter by status and priority
 * ✅ Real-time statistics
 * ✅ Admin can see all tasks
 * ✅ Regular users see only their tasks
 * ✅ Auto-refresh every 30 seconds
 */

export class DashboardComponent implements OnInit, OnDestroy {
  // ── Stats ───────────────────────────────────────────────────────────────
  // Display: Total, Pending, In Progress, Completed, High Priority
  readonly taskStore = inject(TaskStore);
  
  // Dashboard shows different tasks based on user role
  tasks = () => this.authStore.isAdmin()
    ? this.taskStore.filteredAllTasks()  // Admin sees all
    : this.taskStore.filteredMyTasks();  // User sees own

  // ── CRUD Operations ────────────────────────────────────────────────────

  /**
   * CREATE: Add new task
   * Updates store immediately, then refreshes from backend
   */
  createTask(): void {
    if (!this.newTask.title.trim()) return;
    this.saving.set(true);
    this.taskService.createTask(this.newTask).subscribe({
      complete: () => {
        this.newTask = { title: '', description: '', status: 'Pending', priority: 'Normal' };
        this.showForm.set(false);
        this.saving.set(false);
      }
    });
  }

  /**
   * READ: Load tasks
   * Called on init and every 30 seconds
   */
  loadTasks(): void {
    if (this.authStore.isAdmin()) {
      this.taskService.getAllTasks().subscribe();
    } else {
      this.taskService.getMyCreatedTasks().subscribe();
    }
  }

  /**
   * UPDATE: Change task status
   * Pending → In Progress → Completed
   */
  changeStatus(task: Task, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.taskService.updateStatus(task.id, status).subscribe();
  }

  /**
   * DELETE: Remove task
   * With confirmation dialog
   */
  deleteTask(id: number): void {
    if (confirm('Delete this task?')) {
      this.taskService.deleteTask(id).subscribe();
    }
  }

  // ── Filtering ──────────────────────────────────────────────────────────

  resetFilters(): void {
    this.filterSearch = '';
    this.filterStatus = 'All';
    this.filterPriority = 'All';
    this.taskStore.resetFilter();
  }
}
```

---

## 12. Unit Testing

### Task Service Tests

**File**: `src/app/core/services/task.service.spec.ts`

```typescript
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { TaskStore } from '../../store/task.store';
import { NotificationService } from './notification.service';
import { LoggingService } from './logging.service';
import { Task } from '../models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  let taskStore: TaskStore;
  let notificationService: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService, TaskStore, NotificationService, LoggingService]
    });

    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
    taskStore = TestBed.inject(TaskStore);
    notificationService = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getAllTasks', () => {
    it('should fetch all tasks and update store', () => {
      const mockTasks: Task[] = [
        { id: 1, title: 'Task 1', status: 'Pending', priority: 'High' } as Task,
        { id: 2, title: 'Task 2', status: 'Completed', priority: 'Low' } as Task,
      ];

      service.getAllTasks().subscribe(tasks => {
        expect(tasks.length).toBe(2);
        expect(taskStore.allTasks$().length).toBe(2);
      });

      const req = httpMock.expectOne('/api/tasks/all');
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });

    it('should handle errors gracefully', () => {
      service.getAllTasks().subscribe(
        () => fail('should have failed'),
        error => {
          expect(error.status).toBe(500);
        }
      );

      const req = httpMock.expectOne('/api/tasks/all');
      req.flush('Server error', { status: 500, statusText: 'Server Error' });
    });
  });

  describe('createTask', () => {
    it('should create task and show success notification', () => {
      const newTask = { title: 'New Task', status: 'Pending', priority: 'Normal' };
      const created: Task = { ...newTask, id: 3 } as Task;

      spyOn(notificationService, 'success');

      service.createTask(newTask).subscribe(task => {
        expect(task.id).toBe(3);
        expect(notificationService.success).toHaveBeenCalledWith('Task created successfully!');
      });

      const req = httpMock.expectOne('/api/tasks');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newTask);
      req.flush(created);
    });
  });

  describe('deleteTask', () => {
    it('should delete task by id', () => {
      service.deleteTask(1).subscribe();

      const req = httpMock.expectOne('/api/tasks/1');
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });
});
```

### AuthGuard Tests

**File**: `src/app/core/guards/auth.guard.spec.ts`

```typescript
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { AuthStore } from '../../store/auth.store';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let authStore: AuthStore;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthGuard, AuthStore]
    });

    guard = TestBed.inject(AuthGuard);
    authStore = TestBed.inject(AuthStore);
    router = TestBed.inject(Router);
  });

  describe('canActivate', () => {
    it('should allow access if authenticated', () => {
      authStore.setToken('valid-token');
      authStore.setUser({ id: 1, username: 'testuser' });

      const result = guard.canActivate();

      expect(result).toBe(true);
    });

    it('should redirect to login if not authenticated', () => {
      spyOn(router, 'navigate');

      const result = guard.canActivate();

      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });
});
```

### Component Tests

**File**: `src/app/features/dashboard/dashboard.component.spec.ts`

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { TaskService } from '../../core/services/task.service';
import { TaskStore } from '../../store/task.store';
import { AuthStore } from '../../store/auth.store';
import { of } from 'rxjs';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let taskService: TaskService;
  let taskStore: TaskStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [TaskService, TaskStore, AuthStore]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    taskService = TestBed.inject(TaskService);
    taskStore = TestBed.inject(TaskStore);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tasks on init', () => {
    spyOn(taskService, 'getMyCreatedTasks').and.returnValue(of([]));
    
    component.ngOnInit();

    expect(taskService.getMyCreatedTasks).toHaveBeenCalled();
  });

  it('should display task statistics', () => {
    const mockTasks = [
      { id: 1, status: 'Pending', priority: 'High' } as any,
      { id: 2, status: 'Completed', priority: 'Low' } as any,
    ];

    taskStore.setMyTasks(mockTasks);
    fixture.detectChanges();

    const stats = component.taskStore.myTaskStats();
    expect(stats.total).toBe(2);
    expect(stats.pending).toBe(1);
    expect(stats.completed).toBe(1);
  });

  it('should create new task', () => {
    spyOn(taskService, 'createTask').and.returnValue(of({} as any));

    component.newTask = { title: 'Test Task', status: 'Pending', priority: 'Normal' };
    component.createTask();

    expect(taskService.createTask).toHaveBeenCalledWith(component.newTask);
  });

  it('should filter tasks by status', () => {
    const mockTasks = [
      { id: 1, title: 'Task 1', status: 'Pending', priority: 'High' } as any,
      { id: 2, title: 'Task 2', status: 'Completed', priority: 'Low' } as any,
    ];

    taskStore.setMyTasks(mockTasks);
    component.filterStatus = 'Pending';
    fixture.detectChanges();

    const filtered = component.tasks();
    expect(filtered.length).toBe(1);
    expect(filtered[0].status).toBe('Pending');
  });
});
```

---

## Summary Table

| Concept | File | Class | Purpose |
|---------|------|-------|---------|
| **Routing** | `app.routes.ts` | Routes config | Navigate between pages |
| **Route Guard** | `auth.guard.ts` | `AuthGuard` | Protect authenticated routes |
| **Signals** | `auth.store.ts` | `AuthStore` | Auth state management |
| **Signals** | `task.store.ts` | `TaskStore` | Task state management |
| **OnPush** | All components | Various | Performance optimization |
| **DI** | `auth.service.ts` | `AuthService` | Authentication API |
| **DI** | `task.service.ts` | `TaskService` | Task CRUD operations |
| **DI** | `notification.service.ts` | `NotificationService` | User notifications |
| **DI** | `logging.service.ts` | `LoggingService` | Activity logging |
| **ngOnInit** | `dashboard.component.ts` | `DashboardComponent` | Load data on init |
| **ngOnChanges** | `assigned-tasks.component.ts` | `AssignedTasksComponent` | Detect input changes |
| **ngOnDestroy** | `dashboard.component.ts` | `DashboardComponent` | Cleanup resources |
| **Reactive Forms** | `login.component.ts` | `LoginComponent` | User login form |
| **Custom Validators** | `register.component.ts` | `RegisterComponent` | Password matching |
| **Toast Notifications** | `notification-toast.component.ts` | `NotificationToastComponent` | Show error/success |
| **History/Logging** | `history.component.ts` | `HistoryComponent` | Display activity logs |
| **Date Pipe** | `assigned-tasks.component.ts` | `AssignedTasksComponent` | Format dates |
| **Filtering** | `dashboard.component.ts` | `DashboardComponent` | Filter tasks |
| **Data Sharing** | `task.service.ts` | `TaskService` | Store-based sync |
| **Standalone** | `app.component.ts` | `AppComponent` | Root component |
| **Unit Testing** | `*.spec.ts` | Various | Service/component tests |

---

## File Structure

```
src/
├── app/
│   ├── app.component.ts                    (Root component)
│   ├── app.routes.ts                       (Route definitions)
│   │
│   ├── core/
│   │   ├── components/
│   │   │   ├── navbar/navbar.component.ts
│   │   │   └── notification-toast/notification-toast.component.ts
│   │   │
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── task.service.ts
│   │   │   ├── notification.service.ts
│   │   │   └── logging.service.ts
│   │   │
│   │   ├── guards/
│   │   │   └── auth.guard.ts
│   │   │
│   │   └── models/
│   │       ├── task.model.ts
│   │       ├── user.model.ts
│   │       └── activity-log.model.ts
│   │
│   ├── store/
│   │   ├── auth.store.ts
│   │   └── task.store.ts
│   │
│   └── features/
│       ├── auth/
│       │   ├── login/login.component.ts
│       │   └── register/register.component.ts
│       │
│       ├── dashboard/dashboard.component.ts
│       ├── assigned-tasks/assigned-tasks.component.ts
│       └── history/history.component.ts
│
├── styles.scss                             (Global styles + theme)
└── main.ts                                 (Entry point)
```

---

## Key Takeaways

✅ **Routing & Navigation** - Type-safe routing with guards  
✅ **Signals** - Reactive state with automatic dependency tracking  
✅ **Dependency Injection** - Loose coupling and testability  
✅ **OnPush Change Detection** - Optimal performance  
✅ **Lifecycle Hooks** - Component lifecycle management  
✅ **Reactive Forms** - Type-safe form handling  
✅ **Error Handling** - Notifications and logging  
✅ **Data Sharing** - Store-based component communication  
✅ **Standalone Components** - Modern Angular architecture  
✅ **Unit Testing** - Comprehensive test coverage  
✅ **Light Theme** - Accessible, warm color scheme  
✅ **Real-time Updates** - Auto-refresh and live data sync

---

**Version**: 1.0  
**Last Updated**: 2026-03-12  
**Status**: ✅ COMPLETE
