import { TaskPriorityFilterPipe } from './task-priority-filter.pipe';
import { Task } from '../../core/models/task.model';

describe('TaskPriorityFilterPipe', () => {
  const pipe = new TaskPriorityFilterPipe();
  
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

  it('should filter by "High" priority', () => {
    const result = pipe.transform(tasks, 'High');
    expect(result.length).toBe(2);
    expect(result.every(t => t.priority === 'High')).toBe(true);
  });

  it('should filter by "Normal" priority', () => {
    const result = pipe.transform(tasks, 'Normal');
    expect(result.length).toBe(1);
    expect(result[0].title).toBe('T2');
  });

  it('should handle empty or null tasks', () => {
    expect(pipe.transform([], 'High')).toEqual([]);
    expect(pipe.transform(null as any, 'High')).toEqual(null as any);
  });
});
