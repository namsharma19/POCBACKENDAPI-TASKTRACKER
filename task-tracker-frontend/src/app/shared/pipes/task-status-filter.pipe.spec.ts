import { TaskStatusFilterPipe } from './task-status-filter.pipe';
import { Task } from '../../core/models/task.model';

describe('TaskStatusFilterPipe', () => {
    const pipe = new TaskStatusFilterPipe();

    const tasks: Task[] = [
        { id: 1, title: 'T1', description: 'D', priority: 'High', status: 'Pending', createdAt: '', createdById: 1, isCompleted: false },
        { id: 2, title: 'T2', description: 'D', priority: 'Normal', status: 'Pending', createdAt: '', createdById: 1, isCompleted: false },
        { id: 3, title: 'T3', description: 'D', priority: 'Low', status: 'Completed', createdAt: '', createdById: 1, isCompleted: true },
        { id: 4, title: 'T4', description: 'D', priority: 'High', status: 'In Progress', createdAt: '', createdById: 1, isCompleted: false },
    ];

    it('create an instance', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return all tasks when filtered by "All"', () => {
        const result = pipe.transform(tasks, 'All');
        expect(result.length).toBe(4);
    });

    it('should filter by "Pending" status', () => {
        const result = pipe.transform(tasks, 'Pending');
        expect(result.length).toBe(2);
    });

    it('should filter by "Completed" status', () => {
        const result = pipe.transform(tasks, 'Completed');
        expect(result.length).toBe(1);
        expect(result[0].title).toBe('T3');
    });

    it('should handle empty or null tasks', () => {
        expect(pipe.transform([], 'Completed')).toEqual([]);
    });

    it('should filter by "In Progress" status correctly', () => {
        const result = pipe.transform(tasks, 'In Progress');
        expect(result.length).toBe(1);
        expect(result[0].title).toBe('T4');
    });
});
