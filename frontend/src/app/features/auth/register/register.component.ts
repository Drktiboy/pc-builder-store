import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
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
            <h1>Crear Cuenta</h1>
            <p>Regístrate gratis y recibe <strong>$25,000.00 MXN</strong> en tu billetera</p>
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

          @if (success()) {
            <div class="alert alert-success" role="alert">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>¡Cuenta creada exitosamente! Redirigiendo...</span>
            </div>
          }

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form" novalidate>
            <div class="form-group">
              <label for="fullName" class="form-label">Nombre Completo</label>
              <div class="input-wrapper">
                <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <input
                  id="fullName"
                  type="text"
                  formControlName="fullName"
                  class="form-input"
                  [class.error]="isFieldInvalid('fullName')"
                  placeholder="Juan Pérez"
                  autocomplete="name"
                  aria-describedby="fullName-error"
                >
              </div>
              @if (isFieldInvalid('fullName')) {
                <span id="fullName-error" class="form-error">El nombre es requerido</span>
              }
            </div>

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
                  @if (registerForm.get('email')?.errors?.['required']) { El correo es requerido }
                  @if (registerForm.get('email')?.errors?.['email']) { Formato de correo inválido }
                </span>
              }
            </div>

            <div class="form-group">
              <label for="password" class="form-label">Contraseña</label>
              <div class="input-wrapper">
                <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  class="form-input"
                  [class.error]="isFieldInvalid('password')"
                  placeholder="••••••••"
                  autocomplete="new-password"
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
                <span id="password-error" class="form-error">
                  @if (registerForm.get('password')?.errors?.['required']) { La contraseña es requerida }
                  @if (registerForm.get('password')?.errors?.['minlength']) { Mínimo 8 caracteres }
                </span>
              }
            </div>

            <div class="form-group">
              <label for="confirmPassword" class="form-label">Confirmar Contraseña</label>
              <div class="input-wrapper">
                <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="confirmPassword"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="confirmPassword"
                  class="form-input"
                  [class.error]="isFieldInvalid('confirmPassword')"
                  placeholder="••••••••"
                  autocomplete="new-password"
                  aria-describedby="confirmPassword-error"
                >
              </div>
              @if (isFieldInvalid('confirmPassword')) {
                <span id="confirmPassword-error" class="form-error">
                  @if (registerForm.get('confirmPassword')?.errors?.['required']) { Confirma tu contraseña }
                  @if (registerForm.errors?.['passwordMismatch'] && !registerForm.get('confirmPassword')?.errors?.['required']) { Las contraseñas no coinciden }
                </span>
              }
            </div>

            <div class="form-group">
              <label class="checkbox-wrapper" for="terms">
                <input type="checkbox" formControlName="terms" id="terms" required>
                <span class="checkbox-custom"></span>
                <span class="checkbox-text">
                  Acepto los <a routerLink="/terms" target="_blank">Términos y Condiciones</a>, <a routerLink="/privacy" target="_blank">Aviso de Privacidad</a> y <a routerLink="/warranty" target="_blank">Garantías</a>
                </span>
              </label>
              @if (isFieldInvalid('terms')) {
                <span class="form-error">Debes aceptar los términos y condiciones</span>
              }
            </div>

            <div class="benefits-list" role="list">
              <div class="benefit-item" role="listitem">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>Billetera con $25,000.00 MXN de bienvenida</span>
              </div>
              <div class="benefit-item" role="listitem">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span>Build Check: verifica compatibilidad en tiempo real</span>
              </div>
              <div class="benefit-item" role="listitem">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M21 12V7H5V7" />
                  <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                  <path d="M7 12h10" />
                </svg>
                <span>Historial de pedidos y rastreo de envíos</span>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-full" [disabled]="registerForm.invalid || authService.isLoading()">
              @if (authService.isLoading()) {
                <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                </svg>
                Creando cuenta...
              } @else {
                Crear Cuenta Gratis
              }
            </button>
          </form>

          <div class="auth-footer">
            <p>¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p>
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
      max-width: 480px;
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

    .auth-header strong {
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

    .alert-success {
      background: rgba(34, 197, 94, 0.1);
      border: 1px solid rgba(34, 197, 94, 0.3);
      color: var(--success-color);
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

    .checkbox-wrapper {
      display: flex;
      align-items: flex-start;
      gap: 0.625rem;
      cursor: pointer;
      font-size: 0.8125rem;
      color: var(--text-secondary);
      line-height: 1.5;
      user-select: none;
    }

    .checkbox-wrapper input[type="checkbox"] {
      position: absolute;
      opacity: 0;
      width: 18px;
      height: 18px;
      margin: 0;
      cursor: pointer;
      z-index: 1;
    }

    .checkbox-custom {
      width: 18px;
      height: 18px;
      border: 2px solid var(--border-color);
      border-radius: var(--radius-sm);
      position: relative;
      transition: all var(--transition-fast);
      flex-shrink: 0;
      margin-top: 2px;
      background: var(--bg-primary);
    }

    .checkbox-wrapper:hover .checkbox-custom {
      border-color: var(--accent-primary);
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

    .checkbox-text {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 0.25rem;
    }

    .checkbox-text a {
      color: var(--accent-primary);
      text-decoration: none;
    }

    .checkbox-text a:hover {
      text-decoration: underline;
    }

    .benefits-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem;
      background: var(--bg-tertiary);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
    }

    .benefit-item {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .benefit-item svg {
      width: 20px;
      height: 20px;
      color: var(--success-color);
      flex-shrink: 0;
      margin-top: 0.125rem;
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
export class RegisterComponent {
  protected readonly fb = inject(FormBuilder);
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal(false);

  protected readonly registerForm = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
    terms: [false, Validators.requiredTrue]
  }, { validators: this.passwordMatchValidator });

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  protected onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.error.set('');
    this.success.set(false);

    const { fullName, email, password } = this.registerForm.value;

    this.authService.register({
      fullName: fullName!,
      email: email!,
      password: password!
    }).subscribe({
      next: () => {
        this.success.set(true);
        setTimeout(() => {
          this.router.navigate(['/catalog']);
        }, 1500);
      },
      error: (err) => {
        this.error.set(err.error?.error || 'Error al crear la cuenta');
      }
    });
  }

  protected isFieldInvalid(field: string): boolean {
    const control = this.registerForm.get(field);
    return control !== null && control.invalid && (control.dirty || control.touched);
  }
}

// Need to import ChangeDetectionStrategy
import { ChangeDetectionStrategy } from '@angular/core';