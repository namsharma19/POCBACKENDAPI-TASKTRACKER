import {
    ChangeDetectionStrategy, Component, OnInit, inject, signal, computed,
} from '@angular/core';
import { NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoggingService } from '../../core/services/logging.service';
import { ActivityLog, LogLevel } from '../../core/models/activity-log.model';

type CategoryFilter = 'All' | 'Auth' | 'Tasks' | 'HTTP';

@Component({
    selector: 'app-history',
    standalone: true,
    imports: [NgClass, DatePipe, FormsModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Activity History</h1>
        </div>
        <button class="btn-clear" (click)="clearLogs()">🗑 Clear History</button>
      </div>

      <!-- Summary badges -->
      <div class="summary-row">
        @for (lvl of levels; track lvl) {
          <div class="summary-chip" [ngClass]="lvl">
            {{ countByLevel(lvl) }} {{ lvl }}
          </div>
        }
      </div>

      <!-- Filters -->
      <div class="filters">
        <input [ngModel]="filterText()" (ngModelChange)="filterText.set($event)" placeholder="🔍 Search log…" class="filter-input" />
        <select [ngModel]="filterCategory()" (ngModelChange)="filterCategory.set($event)">
          <option value="All">All Categories</option>
          @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
        </select>
        <select [ngModel]="filterLevel()" (ngModelChange)="filterLevel.set($event)">
          <option value="All">All Levels</option>
          @for (l of levels; track l) { <option [value]="l">{{ l }}</option> }
        </select>
      </div>

      <!-- Log list -->
      @if (filteredLogs().length === 0) {
        <div class="empty-state">
          <div class="empty-icon">📜</div>
          <p>No log entries yet. Start using the app to generate history.</p>
        </div>
      } @else {
        <div class="log-list">
          @for (log of filteredLogs(); track log.id) {
            <div class="log-entry" [ngClass]="log.level">
              <div class="log-left">
                <span class="log-icon">{{ icon(log.level) }}</span>
                <div class="log-body">
                  <div class="log-msg">{{ log.message }}</div>
                  @if (log.details) { <div class="log-details">{{ log.details }}</div> }
                </div>
              </div>
              <div class="log-right">
                <span class="log-badge">{{ log.category }}</span>
                <span class="log-time">{{ log.timestamp | date:'HH:mm:ss' }}</span>
                <span class="log-date">{{ log.timestamp | date:'mediumDate' }}</span>
              </div>
            </div>
          }
        </div>
        <p class="log-footer">Showing {{ filteredLogs().length }} of {{ loggingService.logs().length }} entries</p>
      }
    </div>
  `,
    styles: [`
    .page { padding: 2rem; max-width: 1000px; margin: 0 auto; background: var(--bg); min-height: calc(100vh - 60px); }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1.5rem; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; margin: 0 0 .25rem; color: var(--text-primary); }
    .sub { color: var(--text-secondary); font-size: .875rem; margin: 0; }
    .btn-clear { padding: .4rem 1rem; border-radius: 7px; border: 1px solid var(--danger); color: var(--danger); background: white; cursor: pointer; font-size: .85rem; transition: all .2s; }
    .btn-clear:hover { background: var(--danger-light); }
    .summary-row { display: flex; gap: .75rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
    .summary-chip { padding: .3rem .9rem; border-radius: 20px; font-size: .78rem; font-weight: 700; text-transform: uppercase; cursor: default; }
    .summary-chip.success { background: var(--success-light); color: var(--success); }
    .summary-chip.error   { background: var(--danger-light);  color: var(--danger); }
    .summary-chip.warning { background: var(--warning-light); color: var(--warning); }
    .summary-chip.info    { background: var(--info-light);    color: var(--info); }
    .filters { display: flex; gap: 1rem; margin-bottom: 2rem; align-items: center; }
    .filter-input, .filters select { flex: 1; min-width: 0; padding: .6rem 1rem; border-radius: 8px; border: 1px solid var(--border); background: white; color: var(--text-primary); font-size: .9rem; height: 44px; outline: none; transition: all .2s; }
    .filter-input:focus, .filters select:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    .empty-state { text-align: center; padding: 4rem; color: var(--text-secondary); }
    .empty-icon { font-size: 2.5rem; margin-bottom: 1rem; }
    .log-list { display: flex; flex-direction: column; gap: .5rem; }
    .log-entry { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; padding: .85rem 1.1rem; border-radius: 10px; border: 1px solid transparent; background: white; }
    .log-entry.success { border-left: 4px solid var(--success); }
    .log-entry.error   { border-left: 4px solid var(--danger); }
    .log-entry.warning { border-left: 4px solid var(--warning); }
    .log-entry.info    { border-left: 4px solid var(--info); }
    .log-left { display: flex; align-items: flex-start; gap: .75rem; flex: 1; }
    .log-icon { font-size: 1rem; flex-shrink: 0; margin-top: .1rem; }
    .log-msg { font-size: .875rem; font-weight: 500; color: var(--text-primary); }
    .log-details { font-size: .78rem; color: var(--text-secondary); margin-top: .2rem; }
    .log-right { display: flex; flex-direction: column; align-items: flex-end; gap: .2rem; flex-shrink: 0; }
    .log-badge { padding: .15rem .5rem; border-radius: 4px; font-size: .68rem; font-weight: 700; background: var(--surface); color: var(--text-secondary); text-transform: uppercase; }
    .log-time { font-size: .78rem; color: var(--text-secondary); font-variant-numeric: tabular-nums; }
    .log-date { font-size: .7rem; color: var(--text-muted); }
    .log-footer { text-align: center; margin-top: 1rem; font-size: .8rem; color: var(--text-muted); }
  `],
})
export class HistoryComponent implements OnInit {
    readonly loggingService = inject(LoggingService);

    readonly levels: LogLevel[] = ['success', 'info', 'warning', 'error'];
    readonly categories: CategoryFilter[] = ['Auth', 'Tasks', 'HTTP'];

    filterText = signal('');
    filterCategory = signal<CategoryFilter | 'All'>('All');
    filterLevel = signal<LogLevel | 'All'>('All');

    readonly filteredLogs = computed(() => {
        const logs = this.loggingService.logs();
        const q = this.filterText().toLowerCase();
        return logs.filter(l => {
            const catOk = this.filterCategory() === 'All' || l.category === this.filterCategory();
            const lvlOk = this.filterLevel() === 'All' || l.level === this.filterLevel();
            const textOk = !q || l.message.toLowerCase().includes(q) || l.category.toLowerCase().includes(q);
            return catOk && lvlOk && textOk;
        });
    });

    ngOnInit(): void {
        // Logs are already loaded from sessionStorage by LoggingService
    }

    countByLevel(level: string): number {
        return this.loggingService.logs().filter(l => l.level === level).length;
    }

    icon(level: LogLevel): string {
        return { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' }[level];
    }

    clearLogs(): void {
        if (confirm('Clear all log history?')) this.loggingService.clear();
    }
}
