import {
    ChangeDetectionStrategy, Component, inject, signal,
} from '@angular/core';
import {
    FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const pw = control.get('password')?.value;
    const cpw = control.get('confirmPassword')?.value;
    return pw && cpw && pw !== cpw ? { passwordMismatch: true } : null;
}

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [ReactiveFormsModule, RouterLink],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="auth-icon">🚀</div>
          <h1>Create Account</h1>
          <p>Join Task Tracker today</p>
        </div>

        @if (errorMsg()) {
          <div class="alert-error">{{ errorMsg() }}</div>
        }
        @if (successMsg()) {
          <div class="alert-success">{{ successMsg() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form" novalidate>

          <div class="form-group">
            <label for="username">Username</label>
            <input id="username" formControlName="username" type="text"
                   placeholder="Choose a username" [class.invalid]="isInvalid('username')" />
            @if (isInvalid('username')) {
              <span class="field-error">
                @if (form.get('username')?.errors?.['required']) { Username is required. }
                @else { Min 3, max 30 characters. }
              </span>
            }
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" formControlName="email" type="email"
                   placeholder="Your email address" [class.invalid]="isInvalid('email')" />
            @if (isInvalid('email')) {
              <span class="field-error">Valid email is required.</span>
            }
          </div>

          <div class="form-group">
            <label for="role">Role</label>
            <select id="role" formControlName="role">
              <option value="User">User</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" formControlName="password" type="password"
                   placeholder="Min 6 characters" [class.invalid]="isInvalid('password')" />
            @if (isInvalid('password')) {
              <span class="field-error">
                @if (form.get('password')?.errors?.['required']) { Password is required. }
                @else { Min 6 characters. }
              </span>
            }
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <input id="confirmPassword" formControlName="confirmPassword" type="password"
                   placeholder="Repeat your password"
                   [class.invalid]="isInvalid('confirmPassword') || form.errors?.['passwordMismatch']" />
            @if (form.errors?.['passwordMismatch'] && form.get('confirmPassword')?.touched) {
              <span class="field-error">Passwords do not match.</span>
            }
          </div>

          <button type="submit" class="btn-primary" [disabled]="loading()">
            {{ loading() ? 'Creating account…' : 'Create Account' }}
          </button>
        </form>

        <p class="auth-link">Already have an account? <a routerLink="/login">Sign in</a></p>
      </div>
    </div>
  `,
    styles: [`
    .auth-wrapper { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); padding: 2rem; }
    .auth-card { width: 100%; max-width: 440px; background: white; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 2.5rem; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1); }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-icon { font-size: 2.5rem; margin-bottom: .75rem; }
    .auth-header h1 { font-size: 1.6rem; font-weight: 700; margin: 0 0 .4rem; color: var(--text-primary); }
    .auth-header p { color: var(--text-secondary); font-size: .9rem; margin: 0; }
    .alert-error   { background: var(--danger-light); border: 1px solid var(--danger); color: var(--danger); padding: .75rem 1rem; border-radius: 8px; font-size: .875rem; margin-bottom: 1.25rem; }
    .alert-success { background: var(--success-light); border: 1px solid var(--success); color: var(--success); padding: .75rem 1rem; border-radius: 8px; font-size: .875rem; margin-bottom: 1.25rem; }
    .auth-form { display: flex; flex-direction: column; gap: 1.1rem; }
    .form-group { display: flex; flex-direction: column; gap: .4rem; }
    label { font-size: .85rem; font-weight: 600; color: var(--text-secondary); }
    input, select { padding: .7rem 1rem; border-radius: 8px; border: 1px solid var(--border); background: var(--surface); color: var(--text-primary); font-size: .9rem; outline: none; transition: all .2s; }
    input:focus, select:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    input.invalid { border-color: var(--danger); }
    .field-error { color: var(--danger); font-size: .78rem; }
    .btn-primary { margin-top: .5rem; padding: .8rem; border-radius: 8px; border: none; background: var(--primary); color: #fff; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all .2s; }
    .btn-primary:hover { background: var(--primary-hover); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(230, 126, 34, 0.3); }
    .btn-primary:disabled { opacity: .5; cursor: not-allowed; transform: none; }
    .auth-link { text-align: center; margin-top: 1.5rem; font-size: .875rem; color: var(--text-secondary); }
    .auth-link a { color: var(--primary); font-weight: 600; text-decoration: none; }
  `],
})
export class RegisterComponent {
    private readonly fb = inject(FormBuilder);
    private readonly authSvc = inject(AuthService);
    readonly loading = signal(false);
    readonly errorMsg = signal('');
    readonly successMsg = signal('');

    form = this.fb.group(
        {
            username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
            email: ['', [Validators.required, Validators.email]],
            role: ['User'],
            password: ['', [Validators.required, Validators.minLength(6)]],
            confirmPassword: ['', Validators.required],
        },
        { validators: passwordMatchValidator }
    );

    isInvalid(field: string): boolean {
        const c = this.form.get(field);
        return !!(c?.invalid && c.touched);
    }

    onSubmit(): void {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        this.loading.set(true);
        this.errorMsg.set('');
        const { confirmPassword, ...payload } = this.form.getRawValue();
        this.authSvc.register(payload as any).subscribe({
            error: (e) => {
                this.errorMsg.set(e?.error?.message ?? 'Registration failed. Please try again.');
                this.loading.set(false);
            },
            complete: () => this.loading.set(false),
        });
    }
}
