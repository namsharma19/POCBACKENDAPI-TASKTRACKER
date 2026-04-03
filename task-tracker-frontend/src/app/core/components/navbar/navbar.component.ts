import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../../store/auth.store';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [RouterLink, RouterLinkActive],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <nav class="navbar">
      <div class="nav-brand">
        <span class="brand-icon">⚡</span>
        <span class="brand-text">TaskTracker</span>
      </div>
      <div class="nav-links">
        @if (authStore.isAuthenticated()) {
          <a routerLink="/dashboard"      routerLinkActive="active">Dashboard</a>
          <a routerLink="/assigned-tasks" routerLinkActive="active">Assigned</a>
          @if (authStore.isAdmin()) {
            <a routerLink="/history"        routerLinkActive="active">History</a>
          }
        }
      </div>
      <div class="nav-user">
        @if (authStore.isAuthenticated()) {
          <span class="user-chip">
            @if (authStore.isAdmin()) { <span class="role-badge admin">Admin</span> }
            @else { <span class="role-badge">User</span> }
            {{ authStore.displayName() }}
          </span>
          <button class="btn-logout" (click)="authService.logout()">Sign Out</button>
        }
      </div>
    </nav>
  `,
    styles: [`
    .navbar {
      display: flex; align-items: center; gap: 1.5rem;
      padding: 0 2rem; height: 60px;
      background: white; border-bottom: 2px solid var(--border);
      position: sticky; top: 0; z-index: 100; 
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }
    .nav-brand { display: flex; align-items: center; gap: .5rem; margin-right: auto; }
    .brand-icon { font-size: 1.4rem; }
    .brand-text { font-weight: 700; font-size: 1.1rem; color: var(--primary); letter-spacing: -.5px; }
    .nav-links { display: flex; gap: .5rem; }
    .nav-links a {
      padding: .4rem .9rem; border-radius: 6px; font-size: .875rem; font-weight: 500;
      color: var(--text-secondary); text-decoration: none; transition: all .2s;
    }
    .nav-links a:hover, .nav-links a.active {
      background: var(--primary-light); color: var(--primary);
    }
    .nav-user { display: flex; align-items: center; gap: .75rem; }
    .user-chip { display: flex; align-items: center; gap: .5rem; font-size: .85rem; color: var(--text-secondary); }
    .role-badge {
      padding: .15rem .5rem; border-radius: 4px; font-size: .7rem; font-weight: 700;
      background: var(--primary-light); color: var(--primary); text-transform: uppercase;
    }
    .role-badge.admin { background: var(--warning-light); color: var(--warning); }
    .btn-logout {
      padding: .35rem .9rem; border-radius: 6px; border: 1px solid var(--border);
      background: transparent; color: var(--text-secondary); font-size: .8rem;
      cursor: pointer; transition: all .2s;
    }
    .btn-logout:hover { background: var(--danger-light); color: var(--danger); border-color: var(--danger); }
  `],
})
export class NavbarComponent {
    readonly authStore = inject(AuthStore);
    readonly authService = inject(AuthService);
}
