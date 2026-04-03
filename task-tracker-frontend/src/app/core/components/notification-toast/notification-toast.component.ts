import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { NotificationService } from '../../services/notification.service';

@Component({
    selector: 'app-notification-toast',
    standalone: true,
    imports: [NgClass],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="toast-container">
      @for (n of notificationService.notifications(); track n.id) {
        <div class="toast" [ngClass]="n.level" (click)="notificationService.dismiss(n.id)">
          <span class="toast-icon">{{ icon(n.level) }}</span>
          <span class="toast-msg">{{ n.message }}</span>
          <button class="toast-close">✕</button>
        </div>
      }
    </div>
  `,
    styles: [`
    .toast-container {
      position: fixed; bottom: 1.5rem; right: 1.5rem;
      z-index: 9999; display: flex; flex-direction: column; gap: .6rem; max-width: 360px;
    }
    .toast {
      display: flex; align-items: center; gap: .75rem;
      padding: .85rem 1rem; border-radius: 10px; border: 1px solid transparent;
      backdrop-filter: blur(12px); cursor: pointer;
      animation: slideIn .3s ease; box-shadow: 0 4px 12px rgba(0,0,0,.15);
      background: white;
    }
    @keyframes slideIn { from { transform: translateX(120%); opacity: 0; } to { transform: none; opacity: 1; } }
    .toast.success { background: var(--success-light); border-color: var(--success); color: var(--success); }
    .toast.error   { background: var(--danger-light);  border-color: var(--danger);  color: var(--danger); }
    .toast.warning { background: var(--warning-light); border-color: var(--warning); color: var(--warning); }
    .toast.info    { background: var(--info-light);    border-color: var(--info);    color: var(--info); }
    .toast-icon  { font-size: 1rem; }
    .toast-msg   { flex: 1; font-size: .875rem; font-weight: 500; }
    .toast-close { background: none; border: none; cursor: pointer; opacity: .6; color: inherit; font-size: .8rem; }
  `],
})
export class NotificationToastComponent {
    readonly notificationService = inject(NotificationService);
    icon(level: string): string {
        return { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' }[level] ?? '•';
    }
}
