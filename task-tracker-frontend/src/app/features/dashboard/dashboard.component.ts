import {
  ChangeDetectionStrategy, Component, OnDestroy, OnInit,
  inject, signal,
} from '@angular/core';
import { NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
import { TaskStore } from '../../store/task.store';
import { AuthStore } from '../../store/auth.store';
import { Task, TaskDto, TASK_STATUSES, TASK_PRIORITIES, STATUS_FILTER_OPTIONS, PRIORITY_FILTER_OPTIONS, TaskUser } from '../../core/models/task.model';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgClass, DatePipe, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <!-- Stats -->
      <div class="stats-grid">
        <!-- My Tasks (Assigned to Me) -->
        <div class="stat-card">
          <div class="stat-val">{{ taskStore.assignedStats().total }}</div>
          <div class="stat-label">My Tasks</div>
        </div>
        <!-- Status Stats (All tasks available to user) -->
        <div class="stat-card pending">
          <div class="stat-val">{{ (authStore.isAdmin() ? taskStore.allTaskStats() : taskStore.relevantStats()).pending }}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-card progress">
          <div class="stat-val">{{ (authStore.isAdmin() ? taskStore.allTaskStats() : taskStore.relevantStats()).inProgress }}</div>
          <div class="stat-label">In Progress</div>
        </div>
        <div class="stat-card done">
          <div class="stat-val">{{ (authStore.isAdmin() ? taskStore.allTaskStats() : taskStore.relevantStats()).completed }}</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat-card high">
          <div class="stat-val">{{ (authStore.isAdmin() ? taskStore.allTaskStats() : taskStore.relevantStats()).highPriority }}</div>
          <div class="stat-label">High Priority</div>
        </div>
      </div>

      <!-- Header + Create -->
      <div class="section-header">
        <h2>{{ authStore.isAdmin() ? 'All Tasks' : 'My Tasks' }}</h2>
        <button class="btn-create" (click)="showForm.set(!showForm())">
          {{ showForm() ? '✕ Cancel' : '+ New Task' }}
        </button>
      </div>

      <!-- Create Task Form (inline) -->
      @if (showForm()) {
        <div class="task-form-card">
          <h3>Create New Task</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Title *</label>
              <input [(ngModel)]="newTask.title" placeholder="Task title" />
            </div>
            <div class="form-group">
              <label>Priority</label>
              <select [(ngModel)]="newTask.priority">
                @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
              </select>
            </div>
            <div class="form-group full">
              <label>Description</label>
              <textarea [(ngModel)]="newTask.description" rows="3" placeholder="Describe the task…"></textarea>
            </div>
            <div class="form-group">
              <label>Status</label>
              <select [(ngModel)]="newTask.status">
                @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
              </select>
            </div>
            <div class="form-group">
              <label>Due Date</label>
              <input [(ngModel)]="newTask.dueDate" type="date" />
            </div>
            <div class="form-group">
              <label>Assigned To (Optional)</label>
              <select [(ngModel)]="newTask.assignedToId">
                <option [ngValue]="null">-- Unassigned --</option>
                @for (user of assignableUsers(); track user.id) {
                  <option [value]="user.id">{{ user.username }} ({{ user.role }})</option>
                }
              </select>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn-primary" (click)="createTask()" [disabled]="saving()">
              {{ saving() ? 'Creating…' : 'Create Task' }}
            </button>
          </div>
        </div>
      }

      <!-- Filters -->
      <div class="filters">
        <input [(ngModel)]="filterSearch" (ngModelChange)="taskStore.setFilter({search: $event})"
               placeholder="🔍 Search tasks…" class="filter-input" />
        <select [(ngModel)]="filterStatus" (ngModelChange)="taskStore.setFilter({status: $event})">
          @for (s of statusFilters; track s) { <option [value]="s">{{ s }}</option> }
        </select>
        <select [(ngModel)]="filterPriority" (ngModelChange)="taskStore.setFilter({priority: $event})">
          @for (p of priorityFilters; track p) { <option [value]="p">{{ p }}</option> }
        </select>
        <button class="btn-reset" (click)="resetFilters()">Reset</button>
      </div>

      <!-- Task List -->
      @if (taskStore.isLoading()) {
        <div class="loading">Loading tasks…</div>
      } @else if (tasks().length === 0) {
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <p>No tasks found. Create your first task!</p>
        </div>
      } @else {
        <div class="task-list">
          @for (task of tasks(); track task.id) {
            <div class="task-card" [ngClass]="task.priority.toLowerCase()">
              <div class="task-header">
                <div class="task-title-row">
                  <input type="checkbox" [checked]="task.isCompleted"
                         (change)="toggleComplete(task)" class="task-check" />
                  <h4 [class.completed]="task.isCompleted">{{ task.title }}</h4>
                </div>
                <div class="task-badges">
                  <span class="badge status" [ngClass]="statusClass(task.status)">{{ task.status }}</span>
                  <span class="badge priority" [ngClass]="task.priority.toLowerCase()">{{ task.priority }}</span>
                </div>
              </div>
              <p class="task-desc">{{ task.description }}</p>
              <div class="task-meta">
                <span>Created {{ task.createdAt | date:'mediumDate' }}</span>
                @if (task.dueDate) { <span class="due">Due {{ task.dueDate | date:'mediumDate' }}</span> }
                @if (task.assignedToUser) { <span>👤 {{ task.assignedToUser.username }}</span> }
              </div>
              <div class="task-actions">
                <select class="status-select" [value]="task.status" (change)="changeStatus(task, $event)">
                  @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
                </select>
                @if (authStore.isAdmin() || task.createdById === authStore.userId()) {
                  <a class="btn-edit" [routerLink]="['/dashboard/edit', task.id]">Edit</a>
                  <button class="btn-delete" (click)="deleteTask(task.id)">Delete</button>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1200px; margin: 0 auto; background: var(--bg); min-height: calc(100vh - 60px); }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(130px,1fr)); gap: 1rem; margin-bottom: 2rem; }
    .stat-card { background: white; border: 1px solid var(--border); border-radius: var(--radius-md); padding: 1.25rem; text-align: center; transition: all .2s; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04); }
    .stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); }
    .stat-val { font-size: 2rem; font-weight: 700; color: var(--primary); }
    .stat-label { font-size: .8rem; color: var(--text-secondary); margin-top: .25rem; }
    .stat-card.pending .stat-val  { color: var(--warning); }
    .stat-card.progress .stat-val { color: var(--info); }
    .stat-card.done .stat-val     { color: var(--success); }
    .stat-card.high .stat-val     { color: var(--danger); }
    .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; }
    .section-header h2 { font-size: 1.3rem; font-weight: 700; margin: 0; color: var(--text-primary); }
    .btn-create { padding: .5rem 1.25rem; border-radius: 8px; border: none; background: var(--primary); color: #fff; font-weight: 600; cursor: pointer; transition: all .2s; box-shadow: 0 2px 8px rgba(230, 126, 34, 0.2); }
    .btn-create:hover { background: var(--primary-hover); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(230, 126, 34, 0.3); }
    .task-form-card { background: white; border: 1px solid var(--border); border-radius: var(--radius-md); padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); }
    .task-form-card h3 { margin: 0 0 1.25rem; font-size: 1.1rem; color: var(--text-primary); }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: .4rem; }
    .form-group.full { grid-column: span 2; }
    label { font-size: .82rem; font-weight: 600; color: var(--text-secondary); }
    input, select, textarea { padding: .6rem .9rem; border-radius: 7px; border: 1px solid var(--border); background: var(--surface); color: var(--text-primary); font-size: .875rem; outline: none; resize: vertical; transition: all .2s; }
    input:focus, select:focus, textarea:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    .form-actions { margin-top: 1rem; display: flex; justify-content: flex-end; }
    .btn-primary { padding: .6rem 1.5rem; border-radius: 8px; border: none; background: var(--primary); color: #fff; font-weight: 600; cursor: pointer; transition: all .2s; }
    .btn-primary:hover { background: var(--primary-hover); }
    .btn-primary:disabled { opacity: .5; cursor: not-allowed; }
    .filters { display: flex; gap: 1rem; margin-bottom: 2rem; align-items: center; }
    .filter-input, .filters select { flex: 1; min-width: 0; padding: .6rem 1rem; border-radius: 8px; border: 1px solid var(--border); background: white; color: var(--text-primary); font-size: .9rem; height: 44px; outline: none; transition: all .2s; }
    .filter-input:focus, .filters select:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    .btn-reset { flex: 0 0 auto; height: 44px; padding: 0 1.25rem; border-radius: 8px; border: 1px solid var(--border); background: transparent; color: var(--text-secondary); cursor: pointer; transition: all .2s; font-weight: 500; }
    .btn-reset:hover { background: var(--surface); color: var(--text-primary); border-color: var(--text-muted); }
    .loading { text-align: center; padding: 3rem; color: var(--text-secondary); }
    .empty-state { text-align: center; padding: 4rem 2rem; color: var(--text-secondary); }
    .empty-icon { font-size: 3rem; margin-bottom: 1rem; }
    .task-list { display: flex; flex-direction: column; gap: 1rem; }
    .task-card { background: white; border: 1px solid var(--border); border-radius: var(--radius-md); padding: 1.25rem; border-left: 4px solid var(--border); transition: all .2s; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05); }
    .task-card:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }
    .task-card.high   { border-left-color: var(--danger); }
    .task-card.normal { border-left-color: var(--primary); }
    .task-card.low    { border-left-color: var(--success); }
    .task-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: .6rem; }
    .task-title-row { display: flex; align-items: center; gap: .75rem; }
    .task-check { width: 16px; height: 16px; accent-color: var(--primary); cursor: pointer; }
    h4 { margin: 0; font-size: 1rem; font-weight: 600; color: var(--text-primary); }
    h4.completed { text-decoration: line-through; color: var(--text-muted); }
    .task-badges { display: flex; gap: .5rem; flex-shrink: 0; }
    .badge { padding: .2rem .6rem; border-radius: 5px; font-size: .72rem; font-weight: 700; text-transform: uppercase; }
    .badge.status.pending   { background: var(--warning-light); color: var(--warning); }
    .badge.status.inprogress { background: var(--info-light); color: var(--info); }
    .badge.status.completed { background: var(--success-light); color: var(--success); }
    .badge.priority.high   { background: var(--danger-light); color: var(--danger); }
    .badge.priority.normal { background: var(--primary-light); color: var(--primary); }
    .badge.priority.low    { background: var(--success-light); color: var(--success); }
    .task-desc { font-size: .875rem; color: var(--text-secondary); margin: 0 0 .75rem; line-height: 1.5; }
    .task-meta { display: flex; gap: 1rem; font-size: .78rem; color: var(--text-muted); margin-bottom: .75rem; flex-wrap: wrap; }
    .due { color: var(--warning); font-weight: 600; }
    .task-actions { display: flex; gap: .6rem; align-items: center; }
    .status-select { padding: .35rem .7rem; border-radius: 6px; border: 1px solid var(--border); background: var(--surface); color: var(--text-primary); font-size: .8rem; cursor: pointer; }
    .btn-delete { padding: .35rem .8rem; border-radius: 6px; border: 1px solid var(--danger); background: transparent; color: var(--danger); font-size: .8rem; cursor: pointer; transition: all .2s; }
    .btn-delete:hover { background: var(--danger-light); }
    .btn-edit { padding: .35rem .8rem; border-radius: 6px; border: 1px solid var(--primary); background: transparent; color: var(--primary); font-size: .8rem; cursor: pointer; text-decoration: none; transition: all .2s; }
    .btn-edit:hover { background: var(--primary-light); }
  `],
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly taskStore = inject(TaskStore);
  readonly authStore = inject(AuthStore);
  private readonly taskSvc = inject(TaskService);
  private readonly userSvc = inject(UserService);

  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly assignableUsers = signal<TaskUser[]>([]);

  readonly statuses = TASK_STATUSES;
  readonly priorities = TASK_PRIORITIES;
  readonly statusFilters = STATUS_FILTER_OPTIONS;
  readonly priorityFilters = PRIORITY_FILTER_OPTIONS;

  filterSearch = '';
  filterStatus = 'All';
  filterPriority = 'All';

  newTask: TaskDto = { title: '', description: '', status: 'Pending', priority: 'Normal' };

  // Tasks computed from store (admin sees all, user sees own created + assigned)
  tasks = () => this.authStore.isAdmin()
    ? this.taskStore.filteredAllTasks()
    : this.taskStore.filteredRelevantTasks();

  private refreshInterval?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.loadTasks();
    this.loadUsers();
    // Auto-refresh every 30s for live task updates (data sharing)
    this.refreshInterval = setInterval(() => this.loadTasks(), 30_000);
  }

  loadUsers(): void {
    this.userSvc.getAssignableUsers().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.assignableUsers.set(res.data);
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  loadTasks(): void {
    if (this.authStore.isAdmin()) {
      this.taskSvc.getAllTasks().subscribe();
    } else {
      this.taskSvc.getMyCreatedTasks().subscribe();
    }
    // Also load assigned tasks to have accurate 'My Tasks' count on dashboard
    this.taskSvc.getAssignedTasks().subscribe();
  }

  createTask(): void {
    if (!this.newTask.title.trim()) return;
    this.saving.set(true);
    this.taskSvc.createTask(this.newTask).subscribe({
      complete: () => {
        this.newTask = { title: '', description: '', status: 'Pending', priority: 'Normal' };
        this.showForm.set(false);
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  toggleComplete(task: Task): void {
    const next = task.isCompleted ? 'Pending' : 'Completed';
    this.taskSvc.updateStatus(task.id, next).subscribe();
  }

  changeStatus(task: Task, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.taskSvc.updateStatus(task.id, status).subscribe();
  }

  deleteTask(id: number): void {
    if (confirm('Delete this task?')) {
      this.taskSvc.deleteTask(id).subscribe();
    }
  }

  resetFilters(): void {
    this.filterSearch = '';
    this.filterStatus = 'All';
    this.filterPriority = 'All';
    this.taskStore.resetFilter();
  }

  statusClass(status: string): string {
    return { 'Pending': 'pending', 'In Progress': 'inprogress', 'Completed': 'completed' }[status] ?? '';
  }
}
