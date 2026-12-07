import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { User, AuthResponse, RegisterRequest, LoginRequest, Verify2faRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  private readonly _user = signal<User | null>(null);
  private readonly _isLoading = signal(false);
  private readonly _requires2FA = signal(false);
  private readonly _pendingEmail = signal<string | null>(null);

  readonly user = this._user.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly requires2FA = this._requires2FA.asReadonly();
  readonly pendingEmail = this._pendingEmail.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'admin');
  readonly isLogistica = computed(() => this._user()?.role === 'logistica');
  readonly isCliente = computed(() => this._user()?.role === 'cliente');
  readonly walletBalance = computed(() => this._user()?.walletBalance ?? 0);

  constructor() {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user_data');
    if (token && userData) {
      try {
        this._user.set(JSON.parse(userData));
      } catch {
        this.logout();
      }
    }
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    this._isLoading.set(true);
    return new Observable(observer => {
      this.api.post<AuthResponse>('/auth/register', data).subscribe({
        next: (response) => {
          if (response.token) {
            this.setSession(response);
          }
          this._isLoading.set(false);
          observer.next(response);
          observer.complete();
        },
        error: (err) => {
          this._isLoading.set(false);
          observer.error(err);
        }
      });
    });
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    this._isLoading.set(true);
    return new Observable(observer => {
      this.api.post<AuthResponse>('/auth/login', data).subscribe({
        next: (response) => {
          if (response.requires2FA) {
            this._requires2FA.set(true);
            this._pendingEmail.set(response.email ?? null);
          } else if (response.token) {
            this.setSession(response);
          }
          this._isLoading.set(false);
          observer.next(response);
          observer.complete();
        },
        error: (err) => {
          this._isLoading.set(false);
          observer.error(err);
        }
      });
    });
  }

  verify2fa(data: Verify2faRequest): Observable<AuthResponse> {
    this._isLoading.set(true);
    return new Observable(observer => {
      this.api.post<AuthResponse>('/auth/verify-2fa', data).subscribe({
        next: (response) => {
          if (response.token) {
            this.setSession(response);
            this._requires2FA.set(false);
            this._pendingEmail.set(null);
          }
          this._isLoading.set(false);
          observer.next(response);
          observer.complete();
        },
        error: (err) => {
          this._isLoading.set(false);
          observer.error(err);
        }
      });
    });
  }

  private setSession(response: AuthResponse): void {
    if (response.token) {
      localStorage.setItem('access_token', response.token);
      const user: User = {
        id: 0,
        fullName: response.fullName ?? '',
        email: response.email ?? '',
        walletBalance: response.walletBalance ?? 0,
        role: (response.role as User['role']) ?? 'cliente',
        createdAt: new Date().toISOString()
      };
      this._user.set(user);
      localStorage.setItem('user_data', JSON.stringify(user));
    }
  }

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
    this._user.set(null);
    this._requires2FA.set(false);
    this._pendingEmail.set(null);
    this.router.navigate(['/catalog']);
  }

  refreshUser(): void {
    if (this.isAuthenticated()) {
      this.loadUserFromStorage();
    }
  }
}

// Need to import Observable
import { Observable } from 'rxjs';