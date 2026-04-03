import {
  ChangeDetectionStrategy, Component, inject, signal,
} from '@angular/core';
import {
  FormBuilder, ReactiveFormsModule, Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthStore } from '../../../store/auth.store';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="auth-icon">⚡</div>
          <h1>Welcome Back</h1>
          <p>Sign in to your Task Tracker account</p>
        </div>

        @if (errorMsg()) {
          <div class="alert-error">{{ errorMsg() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form" novalidate>
          <div class="form-group">
            <label for="username">Username</label>
            <input id="username" type="text" formControlName="username"
                   placeholder="Enter your username" [class.invalid]="isInvalid('username')" />
            @if (isInvalid('username')) {
              <span class="field-error">Username is required.</span>
            }
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" [type]="showPwd() ? 'text' : 'password'"
                   formControlName="password" placeholder="Enter your password"
                   [class.invalid]="isInvalid('password')" />
            <button type="button" class="pwd-toggle" (click)="showPwd.set(!showPwd())">
              {{ showPwd() ? '🙈' : '👁' }}
            </button>
            @if (isInvalid('password')) {
              <span class="field-error">
                @if (form.get('password')?.errors?.['required']) { Password is required. }
                @else { Minimum 6 characters. }
              </span>
            }
          </div>

          <button type="submit" class="btn-primary" [disabled]="loading()">
            {{ loading() ? 'Signing in…' : 'Sign In' }}
          </button>
        </form>

        <p class="auth-link">No account? <a routerLink="/register">Register here</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); padding: 2rem; }
    .auth-card { width: 100%; max-width: 420px; background: white; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 2.5rem; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1); }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-icon { font-size: 2.5rem; margin-bottom: .75rem; }
    .auth-header h1 { font-size: 1.6rem; font-weight: 700; margin: 0 0 .4rem; color: var(--text-primary); }
    .auth-header p { color: var(--text-secondary); font-size: .9rem; margin: 0; }
    .alert-error { background: var(--danger-light); border: 1px solid var(--danger); color: var(--danger); padding: .75rem 1rem; border-radius: 8px; font-size: .875rem; margin-bottom: 1.25rem; }
    .auth-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-group { display: flex; flex-direction: column; gap: .4rem; position: relative; }
    label { font-size: .85rem; font-weight: 600; color: var(--text-secondary); }
    input { padding: .7rem 1rem; border-radius: 8px; border: 1px solid var(--border); background: var(--surface); color: var(--text-primary); font-size: .9rem; outline: none; transition: border .2s; }
    input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    input.invalid { border-color: var(--danger); }
    .field-error { color: var(--danger); font-size: .78rem; }
    .pwd-toggle { position: absolute; right: .75rem; bottom: 1.8rem; background: none; border: none; cursor: pointer; font-size: 1rem; }
    .btn-primary { margin-top: .5rem; padding: .8rem; border-radius: 8px; border: none; background: var(--primary); color: #fff; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all .2s; }
    .btn-primary:hover { background: var(--primary-hover); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(230, 126, 34, 0.3); }
    .btn-primary:disabled { opacity: .5; cursor: not-allowed; transform: none; }
    .auth-link { text-align: center; margin-top: 1.5rem; font-size: .875rem; color: var(--text-secondary); }
    .auth-link a { color: var(--primary); font-weight: 600; text-decoration: none; }
  `],
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authSvc = inject(AuthService);
  readonly authStore = inject(AuthStore);
  readonly showPwd = signal(false);
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.errorMsg.set('');
    this.authSvc.login(this.form.getRawValue() as any).subscribe({
      error: (e) => {
        this.errorMsg.set(e?.error?.message ?? 'Login failed. Please check your credentials.');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
