// ─── Task Models ──────────────────────────────────────────────────────────────

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Normal' | 'High';
export type TaskStatusFilter = TaskStatus | 'All';
export type TaskPriorityFilter = TaskPriority | 'All';

export interface TaskUser {
    id: number;
    username: string;
    email: string;
    role: string;
}

export interface Task {
    id: number;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assignedToId?: number;
    createdById: number;
    createdAt: string;
    updatedAt?: string;
    dueDate?: string;
    isCompleted: boolean;
    assignedToUser?: TaskUser;
    createdByUser?: TaskUser;
}

export interface TaskDto {
    title: string;
    description: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assignedToId?: number;
    dueDate?: string;
}

export interface TaskFilter {
    status: TaskStatusFilter;
    priority: TaskPriorityFilter;
    search: string;
}

export const TASK_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];
export const TASK_PRIORITIES: TaskPriority[] = ['Low', 'Normal', 'High'];
export const STATUS_FILTER_OPTIONS: TaskStatusFilter[] = ['All', 'Pending', 'In Progress', 'Completed'];
export const PRIORITY_FILTER_OPTIONS: TaskPriorityFilter[] = ['All', 'Low', 'Normal', 'High'];
