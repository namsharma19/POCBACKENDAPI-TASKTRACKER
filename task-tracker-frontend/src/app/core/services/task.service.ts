import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Task, TaskDto } from '../models/task.model';
import { TaskStore } from '../../store/task.store';
import { NotificationService } from './notification.service';
import { LoggingService } from './logging.service';

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
    private readonly http = inject(HttpClient);
    private readonly taskStore = inject(TaskStore);
    private readonly notification = inject(NotificationService);
    private readonly logger = inject(LoggingService);
    private readonly base = `${environment.apiUrl}/tasks`;

    getAllTasks(): Observable<ApiResponse<Task[]>> {
        this.taskStore.setLoading(true);
        return this.http.get<ApiResponse<Task[]>>(`${this.base}/all`).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this.taskStore.setAllTasks(res.data);
                    this.logger.log('info', 'Tasks', `Loaded ${res.data.length} tasks (Admin view)`);
                }
            }),
            finalize(() => this.taskStore.setLoading(false))
        );
    }

    getMyCreatedTasks(): Observable<ApiResponse<Task[]>> {
        this.taskStore.setLoading(true);
        return this.http.get<ApiResponse<Task[]>>(`${this.base}/created`).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this.taskStore.setMyTasks(res.data);
                    this.logger.log('info', 'Tasks', `Loaded ${res.data.length} created tasks`);
                }
            }),
            finalize(() => this.taskStore.setLoading(false))
        );
    }

    getAssignedTasks(): Observable<ApiResponse<Task[]>> {
        this.taskStore.setLoading(true);
        return this.http.get<ApiResponse<Task[]>>(`${this.base}/assigned`).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this.taskStore.setAssignedTasks(res.data);
                    this.logger.log('info', 'Tasks', `Loaded ${res.data.length} assigned tasks`);
                }
            }),
            finalize(() => this.taskStore.setLoading(false))
        );
    }

    getTaskById(id: number): Observable<ApiResponse<Task>> {
        return this.http.get<ApiResponse<Task>>(`${this.base}/${id}`);
    }

    createTask(dto: TaskDto): Observable<ApiResponse<Task>> {
        return this.http.post<ApiResponse<Task>>(this.base, dto).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this.taskStore.addTask(res.data);
                    this.notification.success(`Task "${res.data.title}" created!`);
                    this.logger.log('success', 'Tasks', `Created: "${res.data.title}"`);
                }
            })
        );
    }

    updateTask(id: number, dto: TaskDto): Observable<ApiResponse<Task>> {
        return this.http.put<ApiResponse<Task>>(`${this.base}/${id}`, dto).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this.taskStore.upsertTask(res.data);
                    this.notification.success(`Task "${res.data.title}" updated!`);
                    this.logger.log('info', 'Tasks', `Updated: "${res.data.title}"`);
                }
            })
        );
    }

    deleteTask(id: number): Observable<{ success: boolean; message: string }> {
        return this.http
            .delete<{ success: boolean; message: string }>(`${this.base}/${id}`)
            .pipe(
                tap(res => {
                    if (res.success) {
                        this.taskStore.removeTask(id);
                        this.notification.warning('Task deleted.');
                        this.logger.log('warning', 'Tasks', `Deleted task ID ${id}`);
                    }
                })
            );
    }

    updateStatus(id: number, status: string): Observable<ApiResponse<Task>> {
        return this.http.patch<ApiResponse<Task>>(`${this.base}/${id}/status`, { status }).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this.taskStore.upsertTask(res.data);
                    this.notification.success(`Status updated to "${status}".`);
                    this.logger.log('info', 'Tasks', `Status → ${status} for task ID ${id}`);
                }
            })
        );
    }

    assignTask(id: number, assignedToId: number): Observable<ApiResponse<Task>> {
        return this.http.patch<ApiResponse<Task>>(`${this.base}/${id}/assign`, { assignedToId }).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this.taskStore.upsertTask(res.data);
                    this.notification.success('Task assigned successfully!');
                    this.logger.log('info', 'Tasks', `Task ${id} assigned to user ${assignedToId}`);
                }
            })
        );
    }
}
