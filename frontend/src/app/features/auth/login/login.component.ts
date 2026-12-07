import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-header">
            <div class="auth-logo" routerLink="/catalog">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M6 17h12" />
                <circle cx="8" cy="21" r="2" />
                <circle cx="16" cy="21" r="2" />
              </svg>
              <span>PC Builder Store</span>
            </div>

            @if (!is2faStep()) {
              <h1>Iniciar Sesión</h1>
              <p>Accede a tu cuenta para continuar</p>
            } @else {
              <h1>Verificación 2FA</h1>
              <p>Ingresa el código de 6 dígitos enviado a <strong>{{ pendingEmail() }}</strong></p>
              <p class="auth-hint">Para pruebas: el código aparece en la consola del backend</p>
            }
          </div>

          @if (error()) {
            <div class="alert alert-error" role="alert">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <span>{{ error() }}</span>
            </div>
          }

          @if (!is2faStep()) {
            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form" novalidate>
              <div class="form-group">
                <label for="email" class="form-label">Correo Electrónico</label>
                <div class="input-wrapper">
                  <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <input
                    id="email"
                    type="email"
                    formControlName="email"
                    class="form-input"
                    [class.error]="isFieldInvalid('email')"
                    placeholder="tu@email.com"
                    autocomplete="email"
                    aria-describedby="email-error"
                  >
                </div>
                @if (isFieldInvalid('email')) {
                  <span id="email-error" class="form-error">
                    @if (loginForm.get('email')?.errors?.['required']) { El correo es requerido }
                    @if (loginForm.get('email')?.errors?.['email']) { Formato de correo inválido }
                  </span>
                }
              </div>

              <div class="form-group">
                <label for="password" class="form-label">Contraseña</label>
                <div class="input-wrapper">
                  <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    id="password"
                    [type]="showPassword() ? 'text' : 'password'"
                    formControlName="password"
                    class="form-input"
                    [class.error]="isFieldInvalid('password')"
                    placeholder="••••••••"
                    autocomplete="current-password"
                    aria-describedby="password-error"
                  >
                  <button type="button" class="toggle-password" (click)="showPassword.set(!showPassword())" aria-label="{{ showPassword() ? 'Ocultar' : 'Mostrar' }} contraseña">
                    <svg *ngIf="!showPassword()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <svg *ngIf="showPassword()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  </button>
                </div>
                @if (isFieldInvalid('password')) {
                  <span id="password-error" class="form-error">La contraseña es requerida</span>
                }
              </div>

              <div class="form-options">
                <label class="checkbox-wrapper">
                  <input type="checkbox" formControlName="rememberMe">
                  <span class="checkbox-custom"></span>
                  Recordarme
                </label>
                <a routerLink="/forgot-password" class="forgot-link">¿Olvidaste tu contraseña?</a>
              </div>

              <button type="submit" class="btn btn-primary btn-full" [disabled]="loginForm.invalid || authService.isLoading()">
                @if (authService.isLoading()) {
                  <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                  </svg>
                  Iniciando sesión...
                } @else {
                  Iniciar Sesión
                }
              </button>
            </form>
          } @else {
            <form [formGroup]="twofaForm" (ngSubmit)="on2faSubmit()" class="auth-form" novalidate>
              <div class="form-group">
                <label for="code" class="form-label">Código de 6 dígitos</label>
                <div class="input-wrapper">
                  <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    id="code"
                    type="text"
                    formControlName="code"
                    class="form-input form-input-2fa"
                    [class.error]="isFieldInvalid('code')"
                    placeholder="000000"
                    autocomplete="one-time-code"
                    inputmode="numeric"
                    maxlength="6"
                    aria-describedby="code-error"
                  >
                </div>
                @if (isFieldInvalid('code')) {
                  <span id="code-error" class="form-error">
                    @if (twofaForm.get('code')?.errors?.['required']) { El código es requerido }
                    @if (twofaForm.get('code')?.errors?.['pattern']) { Debe ser 6 dígitos numéricos }
                  </span>
                }
              </div>

              <button type="submit" class="btn btn-primary btn-full" [disabled]="twofaForm.invalid || authService.isLoading()">
                @if (authService.isLoading()) {
                  <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                  </svg>
                  Verificando...
                } @else {
                  Verificar y Acceder
                }
              </button>

              <button type="button" class="btn btn-ghost btn-full" (click)="cancel2fa()" [disabled]="authService.isLoading()">
                Cancelar y volver al login
              </button>
            </form>
          }

          <div class="auth-footer">
            <p>¿No tienes cuenta? <a routerLink="/register">Regístrate gratis</a> y obtén $25,000.00 MXN de bienvenida</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: calc(100vh - 64px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
      background:
        radial-gradient(ellipse at 20% 20%, var(--accent-primary-alpha) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 80%, var(--accent-secondary-alpha) 0%, transparent 50%),
        var(--bg-primary);
    }

    .auth-container {
      width: 100%;
      max-width: 440px;
    }

    .auth-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 2.5rem;
      box-shadow: var(--shadow-xl);
    }

    .auth-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .auth-logo {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      color: var(--text-primary);
      margin-bottom: 1.5rem;
    }

    .auth-logo svg {
      width: 36px;
      height: 36px;
      color: var(--accent-primary);
    }

    .auth-logo span {
      font-size: 1.25rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .auth-header h1 {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
    }

    .auth-header p {
      color: var(--text-secondary);
      margin: 0;
      font-size: 0.9375rem;
    }

    .auth-hint {
      font-size: 0.8125rem !important;
      color: var(--text-muted) !important;
      margin-top: 0.5rem !important;
    }

    .auth-hint strong {
      color: var(--accent-primary);
    }

    .alert {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 1rem;
      border-radius: var(--radius-lg);
      margin-bottom: 1.5rem;
      font-size: 0.875rem;
    }

    .alert-error {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: var(--error-color);
    }

    .alert svg {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
      margin-top: 0.125rem;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 1rem;
      width: 20px;
      height: 20px;
      color: var(--text-muted);
      pointer-events: none;
    }

    .form-input {
      width: 100%;
      padding: 0.875rem 1rem 0.875rem 3rem;
      background: var(--bg-primary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      color: var(--text-primary);
      font-size: 1rem;
      transition: all var(--transition-fast);
    }

    .form-input:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px var(--accent-primary-alpha);
    }

    .form-input.error {
      border-color: var(--error-color);
    }

    .form-input.error:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2);
    }

    .form-input::placeholder {
      color: var(--text-muted);
    }

    .form-input-2fa {
      letter-spacing: 0.5em;
      font-family: 'SF Mono', 'Monospace', monospace;
      font-size: 1.25rem;
      text-align: center;
    }

    .toggle-password {
      position: absolute;
      right: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      border-radius: var(--radius-md);
      transition: color var(--transition-fast);
    }

    .toggle-password:hover {
      color: var(--accent-primary);
    }

    .toggle-password svg {
      width: 20px;
      height: 20px;
    }

    .form-error {
      font-size: 0.8125rem;
      color: var(--error-color);
    }

    .form-options {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .checkbox-wrapper {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .checkbox-wrapper input[type="checkbox"] {
      appearance: none;
      width: 0;
      height: 0;
      position: absolute;
    }

    .checkbox-custom {
      width: 18px;
      height: 18px;
      border: 2px solid var(--border-color);
      border-radius: var(--radius-sm);
      position: relative;
      transition: all var(--transition-fast);
      flex-shrink: 0;
    }

    .checkbox-wrapper input[type="checkbox"]:checked + .checkbox-custom {
      background: var(--accent-primary);
      border-color: var(--accent-primary);
    }

    .checkbox-wrapper input[type="checkbox"]:checked + .checkbox-custom::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 6px;
      width: 5px;
      height: 10px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }

    .checkbox-wrapper input[type="checkbox"]:focus-visible + .checkbox-custom {
      outline: 2px solid var(--accent-primary);
      outline-offset: 2px;
    }

    .forgot-link {
      font-size: 0.875rem;
      color: var(--accent-primary);
      text-decoration: none;
    }

    .forgot-link:hover {
      text-decoration: underline;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.875rem 1.5rem;
      border-radius: var(--radius-lg);
      font-size: 0.9375rem;
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition-fast);
      border: none;
      text-decoration: none;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary {
      background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: var(--shadow-lg);
    }

    .btn-ghost {
      background: transparent;
      color: var(--text-secondary);
      border: 1px solid var(--border-color);
    }

    .btn-ghost:hover:not(:disabled) {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border-color: var(--accent-primary);
    }

    .btn-full {
      width: 100%;
    }

    .btn .spinner {
      animation: spin 1s linear infinite;
      width: 20px;
      height: 20px;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .auth-footer {
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border-color);
      text-align: center;
      color: var(--text-secondary);
      font-size: 0.9375rem;
    }

    .auth-footer a {
      color: var(--accent-primary);
      font-weight: 500;
      text-decoration: none;
    }

    .auth-footer a:hover {
      text-decoration: underline;
    }

    @media (max-width: 480px) {
      .auth-card {
        padding: 1.5rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {
  protected readonly fb = inject(FormBuilder);
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly is2faStep = computed(() => this.authService.requires2FA());
  protected readonly pendingEmail = computed(() => this.authService.pendingEmail() ?? '');
  protected readonly showPassword = signal(false);
  protected readonly error = signal('');

  protected readonly loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    rememberMe: [false]
  });

  protected readonly twofaForm: FormGroup = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
  });

  protected onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.error.set('');
    const { email, password } = this.loginForm.value;

    this.authService.login({ email: email!, password: password! }).subscribe({
      next: (response) => {
        if (!response.requires2FA) {
          this.router.navigate(['/catalog']);
        }
      },
      error: (err) => {
        this.error.set(err.error?.error || 'Error al iniciar sesión');
      }
    });
  }

  protected on2faSubmit(): void {
    if (this.twofaForm.invalid) {
      this.twofaForm.markAllAsTouched();
      return;
    }

    this.error.set('');
    const { code } = this.twofaForm.value;
    const email = this.pendingEmail();

    this.authService.verify2fa({ email, code: code! }).subscribe({
      next: () => {
        this.router.navigate(['/catalog']);
      },
      error: (err) => {
        this.error.set(err.error?.error || 'Código inválido');
      }
    });
  }

  protected cancel2fa(): void {
    this.authService.logout();
    this.twofaForm.reset();
    this.error.set('');
  }

  protected isFieldInvalid(field: string): boolean {
    const form = this.is2faStep() ? this.twofaForm : this.loginForm;
    const control = form.get(field);
    return control !== null && control.invalid && (control.dirty || control.touched);
  }
}

// Need to import ChangeDetectionStrategy
import { ChangeDetectionStrategy } from '@angular/core';