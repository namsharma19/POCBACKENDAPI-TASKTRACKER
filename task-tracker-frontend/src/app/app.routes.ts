import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },

    // ── Public routes ───────────────────────────────────────────────────────────
    {
        path: 'login',
        loadComponent: () =>
            import('./features/auth/login/login.component').then(m => m.LoginComponent),
    },
    {
        path: 'register',
        loadComponent: () =>
            import('./features/auth/register/register.component').then(
                m => m.RegisterComponent
            ),
    },

    // ── Protected routes ────────────────────────────────────────────────────────
    {
        path: 'dashboard',
        canActivate: [authGuard],
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./features/dashboard/dashboard.component').then(
                        m => m.DashboardComponent
                    ),
            },
            {
                path: 'edit/:id',
                loadComponent: () =>
                    import('./features/dashboard/task-edit/task-edit.component').then(
                        m => m.TaskEditComponent
                    ),
            }
        ]
    },
    {
        path: 'assigned-tasks',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./features/assigned-tasks/assigned-tasks.component').then(
                m => m.AssignedTasksComponent
            ),
    },
    {
        path: 'history',
        canActivate: [authGuard, adminGuard],
        loadComponent: () =>
            import('./features/history/history.component').then(
                m => m.HistoryComponent
            ),
    },

    // ── Fallback ────────────────────────────────────────────────────────────────
    { path: '**', redirectTo: 'login' },
];
