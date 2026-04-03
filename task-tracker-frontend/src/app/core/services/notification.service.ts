import { Injectable, signal, computed } from '@angular/core';

export type NotificationLevel = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
    id: string;
    message: string;
    level: NotificationLevel;
}

/**
 * NotificationService — DI-provided toast notification system.
 * Components inject this to push/dismiss notifications reactively via signals.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
    private readonly _notifications = signal<Notification[]>([]);
    readonly notifications = this._notifications.asReadonly();
    readonly hasNotifications = computed(() => this._notifications().length > 0);

    success(message: string): void { this.push(message, 'success'); }
    error(message: string): void { this.push(message, 'error'); }
    warning(message: string): void { this.push(message, 'warning'); }
    info(message: string): void { this.push(message, 'info'); }

    dismiss(id: string): void {
        this._notifications.update(ns => ns.filter(n => n.id !== id));
    }

    private push(message: string, level: NotificationLevel): void {
        const id = crypto.randomUUID();
        this._notifications.update(ns => [...ns, { id, message, level }]);
        setTimeout(() => this.dismiss(id), 4500);
    }
}
