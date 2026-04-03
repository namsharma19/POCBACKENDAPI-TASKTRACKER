import { Injectable, signal } from '@angular/core';
import { ActivityLog, LogLevel } from '../models/activity-log.model';

/**
 * LoggingService — DI-provided logging provider.
 * Stores a history of application events accessible via signal.
 * Persists logs to sessionStorage so they survive in-session navigation.
 */
@Injectable({ providedIn: 'root' })
export class LoggingService {
    private readonly _logs = signal<ActivityLog[]>(this.loadFromSession());
    readonly logs = this._logs.asReadonly();

    log(level: LogLevel, category: string, message: string, details?: string): void {
        const entry: ActivityLog = {
            id: crypto.randomUUID(),
            level,
            category,
            message,
            timestamp: new Date(),
            details,
        };
        this._logs.update(ls => [entry, ...ls].slice(0, 200)); // keep last 200
        this.saveToSession(this._logs());
    }

    clear(): void {
        this._logs.set([]);
        sessionStorage.removeItem('task_logs');
    }

    private loadFromSession(): ActivityLog[] {
        try {
            const raw = sessionStorage.getItem('task_logs');
            if (!raw) return [];
            return (JSON.parse(raw) as ActivityLog[]).map(l => ({
                ...l,
                timestamp: new Date(l.timestamp),
            }));
        } catch {
            return [];
        }
    }

    private saveToSession(logs: ActivityLog[]): void {
        try {
            sessionStorage.setItem('task_logs', JSON.stringify(logs));
        } catch { /* quota exceeded — silently ignore */ }
    }
}
