import {
  ChangeDetectionStrategy, Component, OnInit, inject, signal
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../../core/services/task.service';
import { UserService } from '../../../core/services/user.service';
import { TaskDto, TASK_STATUSES, TASK_PRIORITIES, TaskUser } from '../../../core/models/task.model';
import { AuthStore } from '../../../store/auth.store';

@Component({
  selector: 'app-task-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="edit-page">
      <div class="header">
        <a routerLink="/dashboard" class="btn-back">← Back to Dashboard</a>
        <h1>Edit Task #{{ taskId }}</h1>
      </div>

      @if (loading()) {
        <div class="loading">Loading task details...</div>
      } @else if (error()) {
        <div class="error-box">
          {{ error() }}
          <button (click)="loadTask()">Try Again</button>
        </div>
      } @else {
        <div class="edit-card">
          <div class="form-grid">
            <div class="form-group full">
              <label>Title *</label>
              <input [(ngModel)]="taskData.title" placeholder="Task title" [disabled]="saving()" />
            </div>

            <div class="form-group">
              <label>Status</label>
              <select [(ngModel)]="taskData.status" [disabled]="saving()">
                @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
              </select>
            </div>

            <div class="form-group">
              <label>Priority</label>
              <select [(ngModel)]="taskData.priority" [disabled]="saving()">
                @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
              </select>
            </div>

            <div class="form-group full">
              <label>Description</label>
              <textarea [(ngModel)]="taskData.description" rows="5" placeholder="Detailed description..." [disabled]="saving()"></textarea>
            </div>

            <div class="form-group">
              <label>Due Date</label>
              <input type="date" [(ngModel)]="taskData.dueDate" [disabled]="saving()" />
            </div>

            <div class="form-group">
              <label>Assigned To (Optional)</label>
              <select [(ngModel)]="taskData.assignedToId" [disabled]="saving()">
                <option [ngValue]="null">-- Unassigned --</option>
                @for (user of assignableUsers(); track user.id) {
                  <option [value]="user.id">{{ user.username }} ({{ user.role }})</option>
                }
              </select>
            </div>
          </div>

          <div class="actions">
            <button class="btn-cancel" routerLink="/dashboard" [disabled]="saving()">Cancel</button>
            <button class="btn-save" (click)="save()" [disabled]="saving() || !taskData.title">
              {{ saving() ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .edit-page { padding: 2rem; max-width: 800px; margin: 0 auto; background: var(--bg); min-height: calc(100vh - 60px); }
    .header { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 2rem; }
    .btn-back { color: var(--primary); text-decoration: none; font-size: 0.9rem; font-weight: 500; }
    .btn-back:hover { text-decoration: underline; }
    h1 { margin: 0; font-size: 1.5rem; color: var(--text-primary); }

    .edit-card { background: white; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 2rem; box-shadow: var(--shadow-md); }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
    .form-group.full { grid-column: span 2; }
    label { font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); }
    input, select, textarea { padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); color: var(--text-primary); font-size: 0.9rem; outline: none; transition: all 0.2s; }
    input:focus, select:focus, textarea:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    input:disabled, select:disabled, textarea:disabled { opacity: 0.6; cursor: not-allowed; }

    .actions { margin-top: 2rem; display: flex; justify-content: flex-end; gap: 1rem; }
    .btn-cancel { padding: 0.75rem 1.5rem; border: 1px solid var(--border); border-radius: 8px; background: white; color: var(--text-secondary); cursor: pointer; font-weight: 600; }
    .btn-save { padding: 0.75rem 2rem; border: none; border-radius: 8px; background: var(--primary); color: white; cursor: pointer; font-weight: 600; transition: background 0.2s; }
    .btn-save:hover { background: var(--primary-hover); }
    .btn-save:disabled { opacity: 0.5; cursor: not-allowed; }

    .loading, .error-box { text-align: center; padding: 3rem; color: var(--text-secondary); }
    .error-box { color: var(--danger); border: 1px solid var(--danger); border-radius: 8px; background: var(--danger-light); display: flex; flex-direction: column; gap: 1rem; align-items: center; }
  `]
})
export class TaskEditComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskSvc = inject(TaskService);
  private readonly userSvc = inject(UserService);
  readonly authStore = inject(AuthStore);

  taskId: number = 0;
  taskData: TaskDto = { title: '', description: '', status: 'Pending', priority: 'Normal' };
  
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly assignableUsers = signal<TaskUser[]>([]);

  readonly statuses = TASK_STATUSES;
  readonly priorities = TASK_PRIORITIES;

  ngOnInit(): void {
    this.taskId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.taskId) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.loadTask();
    this.loadUsers();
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

  loadTask(): void {
    this.loading.set(true);
    this.error.set(null);
    this.taskSvc.getTaskById(this.taskId).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const t = res.data;
          this.taskData = {
            title: t.title,
            description: t.description,
            status: t.status,
            priority: t.priority,
            assignedToId: t.assignedToId,
            dueDate: t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : ''
          };
          this.loading.set(false);
        } else {
          this.error.set(res.message || 'Task not found');
          this.loading.set(false);
        }
      },
      error: (err) => {
        this.error.set('Failed to load task details');
        this.loading.set(false);
      }
    });
  }

  save(): void {
    this.saving.set(true);
    this.taskSvc.updateTask(this.taskId, this.taskData).subscribe({
      next: (res) => {
        if (res.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.saving.set(false);
        }
      },
      error: () => this.saving.set(false)
    });
  }
}
