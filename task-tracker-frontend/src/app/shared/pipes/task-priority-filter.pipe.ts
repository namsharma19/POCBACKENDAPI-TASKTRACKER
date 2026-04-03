import { Pipe, PipeTransform } from '@angular/core';
import { Task, TaskPriorityFilter } from '../../core/models/task.model';

/**
 * TaskPriorityFilterPipe — filters a task list by priority.
 * Usage: tasks | taskPriorityFilter : selectedPriority
 */
@Pipe({ name: 'taskPriorityFilter', standalone: true, pure: false })
export class TaskPriorityFilterPipe implements PipeTransform {
    transform(tasks: Task[], priority: TaskPriorityFilter): Task[] {
        if (!tasks || priority === 'All') return tasks;
        return tasks.filter(t => t.priority === priority);
    }
}
