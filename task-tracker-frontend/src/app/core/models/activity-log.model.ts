// ─── Activity Log Models ──────────────────────────────────────────────────────

export type LogLevel = 'info' | 'success' | 'warning' | 'error';

export interface ActivityLog {
    id: string;
    message: string;
    level: LogLevel;
    category: string;
    timestamp: Date;
    details?: string;
}
