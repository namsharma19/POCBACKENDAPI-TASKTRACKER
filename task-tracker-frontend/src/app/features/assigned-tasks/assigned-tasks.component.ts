import {
    ChangeDetectionStrategy, Component, Input, OnChanges,
    OnDestroy, OnInit, SimpleChanges, inject, signal,
} from '@angular/core';
import { NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { TaskStore } from '../../store/task.store';
import { AuthStore } from '../../store/auth.store';
import { Task, TaskStatus, TASK_STATUSES, STATUS_FILTER_OPTIONS, PRIORITY_FILTER_OPTIONS } from '../../core/models/task.model';

/**
 * AssignedTasksComponent
 * Demonstrates: ngOnChanges — detects when assigned tasks input changes
 *               ngOnInit    — initial data load
 *               ngOnDestroy — cleanup
 *               OnPush      — efficient change detection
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
        <div class="refresh-info">
          @if (taskStore.lastRefreshed()) {
            <span class="ts">Last refreshed: {{ taskStore.lastRefreshed() | date:'shortTime' }}</span>
          }
          <button class="btn-refresh" (click)="refresh()">↺ Refresh</button>
        </div>
      </div>

      <!-- Stats -->
      <div class="mini-stats">
        <div class="mini-stat">
          <span class="ms-val">{{ taskStore.assignedStats().total }}</span>
          <span class="ms-label">Total</span>
        </div>
        <div class="mini-stat pending">
          <span class="ms-val">{{ taskStore.assignedStats().pending }}</span>
          <span class="ms-label">Pending</span>
        </div>
        <div class="mini-stat progress">
          <span class="ms-val">{{ taskStore.assignedStats().inProgress }}</span>
          <span class="ms-label">In Progress</span>
        </div>
        <div class="mini-stat done">
          <span class="ms-val">{{ taskStore.assignedStats().completed }}</span>
          <span class="ms-label">Completed</span>
        </div>
      </div>

      <!-- Log of ngOnChanges calls (demonstrating lifecycle hook) -->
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

      <!-- Filters -->
      <div class="filters">
        <input [(ngModel)]="filterSearch" placeholder="🔍 Search assigned tasks…" class="filter-input" />
        <select [(ngModel)]="filterStatus">
          @for (s of statusFilters; track s) { <option [value]="s">{{ s }}</option> }
        </select>
        <button class="btn-reset" (click)="filterSearch=''; filterStatus='All'">Reset</button>
      </div>

      <!-- Task Table -->
      @if (taskStore.isLoading()) {
        <div class="loading">Loading assigned tasks…</div>
      } @else if (filteredTasks().length === 0) {
        <div class="empty-state">
          <div class="empty-icon">🎯</div>
          <p>No tasks assigned to you yet.</p>
        </div>
      } @else {
        <div class="task-table">
          <div class="table-header">
            <span>Title</span><span>Status</span><span>Priority</span>
            <span>Created By</span><span>Due Date</span><span>Actions</span>
          </div>
          @for (task of filteredTasks(); track task.id) {
            <div class="table-row" [ngClass]="{ completed: task.isCompleted }">
              <div class="col-title">
                <span [class.strikethrough]="task.isCompleted">{{ task.title }}</span>
                <p class="desc">{{ task.description }}</p>
              </div>
              <div>
                <span class="badge status" [ngClass]="statusCls(task.status)">{{ task.status }}</span>
              </div>
              <div>
                <span class="badge priority" [ngClass]="task.priority.toLowerCase()">{{ task.priority }}</span>
              </div>
              <div class="col-user">{{ task.createdByUser?.username ?? '—' }}</div>
              <div class="col-date">
                @if (task.dueDate) {
                  <span [class.overdue]="isOverdue(task.dueDate)">{{ task.dueDate | date:'mediumDate' }}</span>
                } @else { — }
              </div>
              <div class="col-actions">
                <select class="status-select" [value]="task.status" (change)="changeStatus(task, $event)">
                  @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
                </select>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
    styles: [`
    .page { padding: 2rem; max-width: 1200px; margin: 0 auto; background: var(--bg); min-height: calc(100vh - 60px); }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.75rem; gap: 1rem; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; margin: 0 0 .25rem; color: var(--text-primary); }
    .sub { color: var(--text-secondary); font-size: .875rem; margin: 0; }
    .refresh-info { display: flex; flex-direction: column; align-items: flex-end; gap: .4rem; }
    .ts { font-size: .78rem; color: var(--text-muted); }
    .btn-refresh { padding: .4rem 1rem; border-radius: 7px; border: 1px solid var(--border); background: white; color: var(--text-secondary); cursor: pointer; font-size: .85rem; transition: all .2s; }
    .btn-refresh:hover { background: var(--primary-light); color: var(--primary); border-color: var(--primary); }
    .mini-stats { display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .mini-stat { display: flex; flex-direction: column; align-items: center; background: white; border: 1px solid var(--border); border-radius: 10px; padding: 1rem 1.5rem; min-width: 90px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04); }
    .ms-val { font-size: 1.5rem; font-weight: 700; color: var(--primary); }
    .ms-label { font-size: .75rem; color: var(--text-secondary); }
    .mini-stat.pending .ms-val  { color: var(--warning); }
    .mini-stat.progress .ms-val { color: var(--info); }
    .mini-stat.done .ms-val     { color: var(--success); }
    .change-log-box { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 1rem; margin-bottom: 1.25rem; font-size: .8rem; color: var(--text-secondary); }
    .change-log-box ul { margin: .5rem 0 0 1rem; padding: 0; }
    .filters { display: flex; gap: 1rem; margin-bottom: 2rem; align-items: center; }
    .filter-input, .filters select { flex: 1; min-width: 0; padding: .6rem 1rem; border-radius: 8px; border: 1px solid var(--border); background: white; color: var(--text-primary); font-size: .9rem; height: 44px; outline: none; transition: all .2s; }
    .filter-input:focus, .filters select:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    .btn-reset { flex: 0 0 auto; height: 44px; padding: 0 1.25rem; border-radius: 8px; border: 1px solid var(--border); background: transparent; color: var(--text-secondary); cursor: pointer; transition: all .2s; font-weight: 500; }
    .btn-reset:hover { background: var(--surface); color: var(--text-primary); border-color: var(--text-muted); }
    .loading, .empty-state { text-align: center; padding: 4rem 2rem; color: var(--text-secondary); }
    .empty-icon { font-size: 2.5rem; margin-bottom: 1rem; }
    .task-table { background: white; border: 1px solid var(--border); border-radius: var(--radius-md); overflow: hidden; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); }
    .table-header { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1.2fr; gap: 1rem; padding: .85rem 1.25rem; background: var(--surface); font-size: .78rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: .5px; }
    .table-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1.2fr; gap: 1rem; padding: 1rem 1.25rem; border-top: 1px solid var(--border); align-items: center; transition: background .15s; }
    .table-row:hover { background: var(--surface); }
    .table-row.completed { opacity: .6; }
    .col-title { display: flex; flex-direction: column; gap: .2rem; }
    .col-title .desc { font-size: .78rem; color: var(--text-muted); margin: 0; }
    .strikethrough { text-decoration: line-through; }
    .col-user { font-size: .85rem; color: var(--text-secondary); }
    .col-date { font-size: .85rem; }
    .overdue { color: var(--danger); font-weight: 600; }
    .col-actions { display: flex; gap: .5rem; }
    .badge { padding: .2rem .6rem; border-radius: 5px; font-size: .7rem; font-weight: 700; text-transform: uppercase; white-space: nowrap; }
    .badge.status.pending    { background: var(--warning-light); color: var(--warning); }
    .badge.status.inprogress { background: var(--info-light); color: var(--info); }
    .badge.status.completed  { background: var(--success-light); color: var(--success); }
    .badge.priority.high   { background: var(--danger-light); color: var(--danger); }
    .badge.priority.normal { background: var(--primary-light); color: var(--primary); }
    .badge.priority.low    { background: var(--success-light); color: var(--success); }
    .status-select { padding: .3rem .6rem; border-radius: 6px; border: 1px solid var(--border); background: var(--surface); color: var(--text-primary); font-size: .78rem; cursor: pointer; }
  `],
})
export class AssignedTasksComponent implements OnInit, OnChanges, OnDestroy {
    /** Input to demonstrate ngOnChanges — can be set by a parent/router */
    @Input() userId?: number;

    readonly taskStore = inject(TaskStore);
    readonly authStore = inject(AuthStore);
    private readonly taskSvc = inject(TaskService);

    readonly changeLog = signal<string[]>([]);

    readonly statuses = TASK_STATUSES;
    readonly statusFilters = STATUS_FILTER_OPTIONS;

    filterSearch = '';
    filterStatus = 'All';

    filteredTasks = () => this.taskStore.assignedTasks().filter(t => {
        const sq = this.filterSearch.toLowerCase();
        const statusOk = this.filterStatus === 'All' || t.status === this.filterStatus;
        const searchOk = !sq || t.title.toLowerCase().includes(sq) || t.description.toLowerCase().includes(sq);
        return statusOk && searchOk;
    });

    // ── Lifecycle hooks ───────────────────────────────────────────────────────────

    ngOnInit(): void {
        this.loadTasks();
    }

    /**
     * ngOnChanges — called when @Input() userId changes.
     * Used to reload assigned tasks when the parent passes a new userId.
     */
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['userId'] && !changes['userId'].firstChange) {
            const prev = changes['userId'].previousValue;
            const curr = changes['userId'].currentValue;
            this.changeLog.update(log => [
                `userId changed: ${prev} → ${curr} (${new Date().toLocaleTimeString()})`,
                ...log.slice(0, 4),
            ]);
            this.loadTasks(); // reload tasks for new user
        }
    }

    ngOnDestroy(): void {
        // In a real app: unsubscribe any manual subscriptions here
    }

    // ── Actions ──────────────────────────────────────────────────────────────────

    loadTasks(): void {
        this.taskSvc.getAssignedTasks().subscribe();
    }

    refresh(): void {
        this.loadTasks();
    }

    changeStatus(task: Task, event: Event): void {
        const status = (event.target as HTMLSelectElement).value as TaskStatus;
        this.taskSvc.updateStatus(task.id, status).subscribe();
    }

    statusCls(status: string): string {
        return { 'Pending': 'pending', 'In Progress': 'inprogress', 'Completed': 'completed' }[status] ?? '';
    }

    isOverdue(dueDate: string): boolean {
        return new Date(dueDate) < new Date();
    }
}
