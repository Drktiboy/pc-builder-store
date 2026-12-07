import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CartItem } from '../../core/models/cart.model';
import { ClickOutsideDirective } from '../../shared/directives/click-outside.directive';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, ClickOutsideDirective],
  template: `
    <nav class="navbar" role="navigation" aria-label="Navegación principal">
      <div class="navbar-container">
        <a routerLink="/catalog" class="navbar-brand" aria-label="PC Builder Store - Inicio">
          <svg class="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M6 17h12" />
            <circle cx="8" cy="21" r="2" />
            <circle cx="16" cy="21" r="2" />
          </svg>
          <span class="brand-text">PC Builder Store</span>
        </a>

        <div class="navbar-center">
          <div class="search-form" role="search">
            <label for="search-input" class="sr-only">Buscar productos</label>
            <input
              id="search-input"
              type="search"
              class="search-input"
              placeholder="Buscar componentes..."
              [value]="searchTerm()"
              (input)="onSearch($event)"
              (keydown.enter)="onSearchSubmit()"
            >
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </div>
        </div>

        <div class="navbar-right">
          <button
            class="theme-toggle"
            (click)="toggleTheme()"
            [attr.aria-label]="theme() === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
            aria-pressed="theme() === 'dark'"
          >
            @if (theme() === 'dark') {
              <svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            } @else {
              <svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            }
          </button>

          @if (authService.isAuthenticated()) {
            <div class="wallet-info" title="Saldo disponible en billetera">
              <svg class="wallet-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 12V7H5V7" />
                <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                <path d="M7 12h10" />
              </svg>
              <span class="wallet-balance">{{ formatCurrency(authService.walletBalance()) }} MXN</span>
            </div>

            <div class="cart-link-wrapper" routerLink="/cart" routerLinkActive="active">
              <a routerLink="/cart" class="cart-link" aria-label="Carrito de compras">
                <svg class="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                @if (cartCount() > 0) {
                  <span class="cart-badge" aria-label="{{ cartCount() }} artículos en el carrito">{{ cartCount() }}</span>
                }
              </a>
            </div>

            <div class="user-menu">
              <button class="user-btn" (click)="toggleUserMenu()" aria-expanded="userMenuOpen()" aria-haspopup="true" aria-label="Menú de usuario">
                <svg class="user-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span class="user-name">{{ authService.user()?.fullName }}</span>
                <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              @if (userMenuOpen()) {
                <div class="user-dropdown" role="menu" (clickOutside)="closeUserMenu()">
                  <a routerLink="/my-orders" class="dropdown-item" role="menuitem" (click)="closeUserMenu()">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M21 12V7H5V7" />
                      <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                      <path d="M7 12h10" />
                    </svg>
                    Mis Pedidos
                  </a>

                  @if (authService.isAdmin()) {
                    <a routerLink="/admin" class="dropdown-item" role="menuitem" (click)="closeUserMenu()">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <path d="M8 21h8" />
                        <path d="M12 17v4" />
                      </svg>
                      Panel Admin
                    </a>
                  }

                  @if (authService.isLogistica() || authService.isAdmin()) {
                    <a routerLink="/logistics" class="dropdown-item" role="menuitem" (click)="closeUserMenu()">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M22 8.5V6a2 2 0 0 0-2-2H10" />
                        <path d="M14 6v12a2 2 0 0 1-2 2H6" />
                        <path d="M8 16a2 2 0 0 0 0 4h8a2 2 0 0 0 0-4" />
                      </svg>
                      Portal Logística
                    </a>
                  }

                  <hr class="dropdown-divider" />

                  <button class="dropdown-item logout-btn" role="menuitem" (click)="logout()">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Cerrar Sesión
                  </button>
                </div>
              }
            </div>
          } @else {
            <div class="auth-buttons">
              <a routerLink="/login" class="btn btn-ghost" routerLinkActive="active">Iniciar Sesión</a>
              <a routerLink="/register" class="btn btn-primary" routerLinkActive="active">Registrarse</a>
            </div>
          }
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: var(--bg-navbar);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border-color);
    }

    .navbar-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 1.5rem;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      color: var(--text-primary);
      flex-shrink: 0;
    }

    .logo-icon {
      width: 32px;
      height: 32px;
      color: var(--accent-primary);
    }

    .brand-text {
      font-size: 1.25rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .navbar-center {
      flex: 1;
      max-width: 600px;
      display: flex;
      justify-content: center;
    }

    .search-form {
      position: relative;
      width: 100%;
      max-width: 500px;
    }

    .search-input {
      width: 100%;
      padding: 0.625rem 1rem 0.625rem 2.75rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-full);
      color: var(--text-primary);
      font-size: 0.9375rem;
      transition: all var(--transition-fast);
    }

    .search-input:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px var(--accent-primary-alpha);
    }

    .search-input::placeholder {
      color: var(--text-muted);
    }

    .search-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      width: 18px;
      height: 18px;
      color: var(--text-muted);
      pointer-events: none;
    }

    .navbar-right {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-shrink: 0;
    }

    .wallet-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background: linear-gradient(135deg, var(--accent-primary-alpha), var(--accent-secondary-alpha));
      border: 1px solid var(--accent-primary);
      border-radius: var(--radius-full);
      font-weight: 600;
      font-size: 0.875rem;
      color: var(--accent-primary);
      white-space: nowrap;
    }

    .wallet-icon {
      width: 18px;
      height: 18px;
    }

    .wallet-balance {
      font-variant-numeric: tabular-nums;
    }

    .cart-link-wrapper {
      position: relative;
    }

    .cart-link {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-lg);
      color: var(--text-secondary);
      text-decoration: none;
      transition: all var(--transition-fast);
      position: relative;
    }

    .cart-link:hover {
      background: var(--bg-secondary);
      color: var(--accent-primary);
    }

    .cart-link.active {
      background: var(--accent-primary-alpha);
      color: var(--accent-primary);
    }

    .cart-icon {
      width: 22px;
      height: 22px;
    }

    .cart-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      background: var(--accent-primary);
      color: white;
      border-radius: var(--radius-full);
      font-size: 0.6875rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }

    .user-menu {
      position: relative;
    }

    .user-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem 0.5rem 0.5rem;
      background: transparent;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      color: var(--text-primary);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .user-btn:hover {
      border-color: var(--accent-primary);
      background: var(--accent-primary-alpha);
    }

    .user-icon {
      width: 20px;
      height: 20px;
      color: var(--accent-primary);
    }

    .chevron-icon {
      width: 16px;
      height: 16px;
      color: var(--text-muted);
      transition: transform var(--transition-fast);
    }

    .user-menu.open .chevron-icon {
      transform: rotate(180deg);
    }

    .user-dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      min-width: 220px;
      background: var(--bg-navbar);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xl);
      padding: 0.5rem;
      animation: dropdownIn 0.15s ease-out;
      z-index: 100;
    }

    @keyframes dropdownIn {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      width: 100%;
      padding: 0.75rem 1rem;
      border: none;
      background: transparent;
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      transition: all var(--transition-fast);
      text-align: left;
    }

    .dropdown-item:hover {
      background: var(--bg-tertiary);
      color: var(--accent-primary);
    }

    .dropdown-item svg {
      width: 18px;
      height: 18px;
      color: var(--text-secondary);
      flex-shrink: 0;
    }

    .dropdown-item:hover svg {
      color: var(--accent-primary);
    }

    .dropdown-divider {
      border: none;
      border-top: 1px solid var(--border-color);
      margin: 0.5rem 0;
    }

    .logout-btn {
      color: var(--error-color);
    }

    .logout-btn:hover {
      background: rgba(239, 68, 68, 0.1);
    }

    .logout-btn svg {
      color: var(--error-color);
    }

    .auth-buttons {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .theme-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      background: var(--bg-input);
      color: var(--text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .theme-toggle:hover {
      border-color: var(--accent-primary);
      background: var(--accent-primary-alpha);
      color: var(--accent-primary);
      transform: translateY(-2px);
    }

    .theme-toggle:focus-visible {
      outline: 2px solid var(--accent-primary);
      outline-offset: 2px;
    }

    .theme-icon {
      width: 22px;
      height: 22px;
      transition: transform var(--transition-fast);
    }

    .theme-toggle:hover .theme-icon {
      transform: rotate(15deg);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (max-width: 768px) {
      .navbar-center {
        display: none;
      }

      .wallet-info span {
        display: none;
      }

      .user-name {
        display: none;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavbarComponent {
  protected readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  protected readonly searchTerm = signal('');
  protected readonly userMenuOpen = signal(false);
  protected readonly cartItems = signal<CartItem[]>([]);
  protected readonly cartCount = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.quantity, 0)
  );

  // Theme management
  protected readonly theme = signal<'light' | 'dark'>('dark');

  constructor() {
    this.loadCartCount();
    this.initTheme();
    // Refresh cart count periodically
    setInterval(() => this.loadCartCount(), 30000);
  }

  private initTheme(): void {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme ?? (prefersDark ? 'dark' : 'light');
    this.theme.set(initialTheme);
    this.applyTheme(initialTheme);
  }

  protected toggleTheme(): void {
    const newTheme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(newTheme);
    localStorage.setItem('theme', newTheme);
    this.applyTheme(newTheme);
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    document.documentElement.setAttribute('data-theme', theme);
  }

  private loadCartCount(): void {
    if (this.authService.isAuthenticated()) {
      this.cartService.getCart().subscribe({
        next: (items) => this.cartItems.set(items),
        error: () => {}
      });
    }
  }

  protected onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  protected onSearchSubmit(): void {
    if (this.searchTerm().trim()) {
      this.router.navigate(['/catalog'], { queryParams: { search: this.searchTerm() } });
    }
  }

  protected toggleUserMenu(): void {
    this.userMenuOpen.update(v => !v);
  }

  protected closeUserMenu(): void {
    this.userMenuOpen.set(false);
  }

  protected logout(): void {
    this.authService.logout();
    this.closeUserMenu();
  }

  protected formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }
}

// Need to import ChangeDetectionStrategy
import { ChangeDetectionStrategy } from '@angular/core';