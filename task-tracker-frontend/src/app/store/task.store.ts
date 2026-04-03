import { computed, Injectable, signal } from '@angular/core';
import { Task, TaskFilter } from '../core/models/task.model';

const DEFAULT_FILTER: TaskFilter = { status: 'All', priority: 'All', search: '' };

/**
 * TaskStore — Signal-based state management for tasks.
 * All filtered views are computed signals → zero boilerplate subscriptions.
 */
@Injectable({ providedIn: 'root' })
export class TaskStore {
    // ── Private writable signals ────────────────────────────────────────────────
    private readonly _allTasks = signal<Task[]>([]);
    private readonly _myTasks = signal<Task[]>([]);
    private readonly _assignedTasks = signal<Task[]>([]);
    private readonly _isLoading = signal(false);
    private readonly _filter = signal<TaskFilter>({ ...DEFAULT_FILTER });
    private readonly _lastRefreshed = signal<Date | null>(null);

    // ── Public readonly signals ─────────────────────────────────────────────────
    readonly allTasks = this._allTasks.asReadonly();
    readonly myTasks = this._myTasks.asReadonly();
    readonly assignedTasks = this._assignedTasks.asReadonly();
    readonly isLoading = this._isLoading.asReadonly();
    readonly filter = this._filter.asReadonly();
    readonly lastRefreshed = this._lastRefreshed.asReadonly();

    // ── Computed filtered views ─────────────────────────────────────────────────
    readonly filteredMyTasks = computed(() =>
        this.applyFilter(this._myTasks(), this._filter())
    );

    readonly filteredAssignedTasks = computed(() =>
        this.applyFilter(this._assignedTasks(), this._filter())
    );

    readonly filteredAllTasks = computed(() =>
        this.applyFilter(this._allTasks(), this._filter())
    );

    // Union of created and assigned for regular users (effectively "All my relevant tasks")
    readonly relevantTasks = computed(() => {
        const combined = [...this._myTasks(), ...this._assignedTasks()];
        return Array.from(new Map(combined.map(t => [t.id, t])).values());
    });

    readonly filteredRelevantTasks = computed(() =>
        this.applyFilter(this.relevantTasks(), this._filter())
    );

    // ── Computed stats ──────────────────────────────────────────────────────────
    readonly myTaskStats = computed(() => ({
        total: this._myTasks().length,
        pending: this._myTasks().filter(t => t.status === 'Pending').length,
        inProgress: this._myTasks().filter(t => t.status === 'In Progress').length,
        completed: this._myTasks().filter(t => t.status === 'Completed').length,
        highPriority: this._myTasks().filter(t => t.priority === 'High').length,
    }));

    readonly allTaskStats = computed(() => ({
        total: this._allTasks().length,
        pending: this._allTasks().filter(t => t.status === 'Pending').length,
        inProgress: this._allTasks().filter(t => t.status === 'In Progress').length,
        completed: this._allTasks().filter(t => t.status === 'Completed').length,
        highPriority: this._allTasks().filter(t => t.priority === 'High').length,
    }));

    readonly relevantStats = computed(() => ({
        total: this.relevantTasks().length,
        pending: this.relevantTasks().filter(t => t.status === 'Pending').length,
        inProgress: this.relevantTasks().filter(t => t.status === 'In Progress').length,
        completed: this.relevantTasks().filter(t => t.status === 'Completed').length,
        highPriority: this.relevantTasks().filter(t => t.priority === 'High').length,
    }));

    readonly assignedStats = computed(() => ({
        total: this._assignedTasks().length,
        pending: this._assignedTasks().filter(t => t.status === 'Pending').length,
        inProgress: this._assignedTasks().filter(t => t.status === 'In Progress').length,
        completed: this._assignedTasks().filter(t => t.status === 'Completed').length,
        highPriority: this._assignedTasks().filter(t => t.priority === 'High').length,
    }));

    // ── Private helpers ─────────────────────────────────────────────────────────
    private applyFilter(tasks: Task[], f: TaskFilter): Task[] {
        return tasks.filter(t => {
            const statusOk = f.status === 'All' || t.status === f.status;
            const priorityOk = f.priority === 'All' || t.priority === f.priority;
            const searchOk = !f.search ||
                t.title.toLowerCase().includes(f.search.toLowerCase()) ||
                t.description.toLowerCase().includes(f.search.toLowerCase());
            return statusOk && priorityOk && searchOk;
        });
    }

    // ── Mutation methods ────────────────────────────────────────────────────────
    setAllTasks(tasks: Task[]): void { this._allTasks.set(tasks); this.stamp(); }
    setMyTasks(tasks: Task[]): void { this._myTasks.set(tasks); this.stamp(); }
    setAssignedTasks(tasks: Task[]): void { this._assignedTasks.set(tasks); this.stamp(); }
    setLoading(v: boolean): void { this._isLoading.set(v); }
    setFilter(p: Partial<TaskFilter>): void { this._filter.update(f => ({ ...f, ...p })); }
    resetFilter(): void { this._filter.set({ ...DEFAULT_FILTER }); }

    addTask(task: Task): void {
        this._myTasks.update(ts => [task, ...ts]);
        this._allTasks.update(ts => [task, ...ts]);
    }

    upsertTask(task: Task): void {
        const update = (ts: Task[]) =>
            ts.findIndex(t => t.id === task.id) >= 0
                ? ts.map(t => t.id === task.id ? task : t)
                : ts;
        this._myTasks.update(update);
        this._assignedTasks.update(ts => ts.map(t => t.id === task.id ? task : t));
        this._allTasks.update(ts => ts.map(t => t.id === task.id ? task : t));
    }

    removeTask(id: number): void {
        this._myTasks.update(ts => ts.filter(t => t.id !== id));
        this._allTasks.update(ts => ts.filter(t => t.id !== id));
    }

    private stamp(): void { this._lastRefreshed.set(new Date()); }
}
