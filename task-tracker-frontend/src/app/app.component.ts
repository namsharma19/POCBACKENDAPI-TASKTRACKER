import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthStore } from './store/auth.store';
import { NavbarComponent } from './core/components/navbar/navbar.component';
import { NotificationToastComponent } from './core/components/notification-toast/notification-toast.component';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet, NavbarComponent, NotificationToastComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <app-navbar />
    <main class="main-content">
      <router-outlet />
    </main>
    <app-notification-toast />
  `,
    styles: [`
    :host { display: flex; flex-direction: column; min-height: 100vh; }
    .main-content { flex: 1; }
  `],
})
export class AppComponent implements OnInit {
    private readonly authStore = inject(AuthStore);

    ngOnInit(): void {
        // Rehydrate auth state from localStorage on app start
        this.authStore.initialize();
    }
}
