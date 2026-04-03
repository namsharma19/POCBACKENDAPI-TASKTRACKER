import { Pipe, PipeTransform } from '@angular/core';
import { Task, TaskStatusFilter } from '../../core/models/task.model';

/**
 * TaskStatusFilterPipe — filters a task list by status.
 * Usage: tasks | taskStatusFilter : selectedStatus
 */
@Pipe({ name: 'taskStatusFilter', standalone: true, pure: false })
export class TaskStatusFilterPipe implements PipeTransform {
    transform(tasks: Task[], status: TaskStatusFilter): Task[] {
        if (!tasks || status === 'All') return tasks;
        return tasks.filter(t => t.status === status);
    }
}
