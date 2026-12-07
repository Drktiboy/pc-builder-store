import { Component, computed, effect, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Product } from '../../core/models/product.model';
import { CartItem, AddToCartRequest } from '../../core/models/cart.model';
import { Category } from '../../core/models/admin.model';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="catalog-page">
      <aside class="catalog-sidebar" [class.open]="sidebarOpen()">
        <div class="sidebar-header">
          <h2>Filtros</h2>
          <button class="sidebar-close" (click)="sidebarOpen.set(false)" aria-label="Cerrar filtros">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        <div class="sidebar-content">
          <section class="filter-section">
            <h3>Categorías</h3>
            <ul class="filter-list" role="list">
              <li>
                <label class="filter-option">
                  <input type="radio" name="category" [checked]="!selectedCategory()" (change)="onCategoryChange('')">
                  <span>Todas</span>
                </label>
              </li>
              @for (cat of categories(); track cat.slug) {
                <li>
                  <label class="filter-option">
                    <input type="radio" name="category" [checked]="selectedCategory() === cat.slug" (change)="onCategoryChange(cat.slug)">
                    <span>{{ cat.name }}</span>
                    <span class="filter-count">({{ getCategoryCount(cat.slug) }})</span>
                  </label>
                </li>
              }
            </ul>
          </section>

          <section class="filter-section">
            <h3>Socket CPU</h3>
            <ul class="filter-list" role="list">
              <li>
                <label class="filter-option">
                  <input type="radio" name="socket" [checked]="!selectedSocket()" (change)="onSocketChange('')">
                  <span>Todos</span>
                </label>
              </li>
              @for (socket of sockets(); track socket) {
                <li>
                  <label class="filter-option">
                    <input type="radio" name="socket" [checked]="selectedSocket() === socket" (change)="onSocketChange(socket)">
                    <span>{{ socket }}</span>
                    <span class="filter-count">({{ getSocketCount(socket) }})</span>
                  </label>
                </li>
              }
            </ul>
          </section>

          <section class="filter-section">
            <h3>Tipo de RAM</h3>
            <ul class="filter-list" role="list">
              <li>
                <label class="filter-option">
                  <input type="radio" name="ram" [checked]="!selectedRam()" (change)="onRamChange('')">
                  <span>Todos</span>
                </label>
              </li>
              @for (ram of ramTypes(); track ram) {
                <li>
                  <label class="filter-option">
                    <input type="radio" name="ram" [checked]="selectedRam() === ram" (change)="onRamChange(ram)">
                    <span>{{ ram }}</span>
                    <span class="filter-count">({{ getRamCount(ram) }})</span>
                  </label>
                </li>
              }
            </ul>
          </section>

          <section class="filter-section">
            <h3>Disponibilidad</h3>
            <label class="filter-checkbox">
              <input type="checkbox" [checked]="inStockOnly()" (change)="inStockOnly.set($event.target.checked)">
              <span>Solo en stock</span>
            </label>
          </section>

          @if (hasActiveFilters()) {
            <button class="btn btn-secondary btn-full" (click)="clearFilters()">Limpiar filtros</button>
          }
        </div>
      </aside>

      <main class="catalog-main">
        <div class="catalog-header">
          <div class="catalog-title-section">
            <h1>Catálogo de Componentes</h1>
            <p class="catalog-subtitle">{{ filteredProducts().length }} productos encontrados</p>
          </div>

          <div class="catalog-toolbar">
            <button class="sidebar-toggle" (click)="sidebarOpen.set(true)" aria-label="Abrir filtros">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
              Filtros
            </button>

            <div class="sort-select">
              <label for="sort" class="sr-only">Ordenar por</label>
              <select id="sort" [(ngModel)]="sortBy" (change)="onSortChange()">
                <option value="name">Nombre (A-Z)</option>
                <option value="price-asc">Precio: Menor a Mayor</option>
                <option value="price-desc">Precio: Mayor a Menor</option>
                <option value="stock">Stock: Mayor a Menor</option>
                <option value="newest">Más Recientes</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Category Filter Chips -->
        <div class="category-chips" role="group" aria-label="Filtrar por categoría">
          <button
            class="chip"
            [class.active]="!selectedCategory()"
            (click)="onCategoryChange('')"
            aria-pressed="false">
            Todas
          </button>
          @for (cat of categories(); track cat.slug) {
            <button
              class="chip"
              [class.active]="selectedCategory() === cat.slug"
              (click)="onCategoryChange(cat.slug)"
              [attr.aria-pressed]="selectedCategory() === cat.slug">
              {{ cat.name }}
              <span class="chip-count">{{ getCategoryCount(cat.slug) }}</span>
            </button>
          }
        </div>

        <!-- Socket/RAM Quick Filters -->
        <div class="spec-filters" role="group" aria-label="Filtrar por especificaciones">
          <div class="spec-filter-group">
            <label>Socket:</label>
            <select
              [(ngModel)]="selectedSocket"
              (change)="onSocketChange($event)"
              class="spec-select">
              <option value="">Todos</option>
              @for (socket of sockets(); track socket) {
                <option [value]="socket">{{ socket }} ({{ getSocketCount(socket) }})</option>
              }
            </select>
          </div>
          <div class="spec-filter-group">
            <label>RAM:</label>
            <select
              [(ngModel)]="selectedRam"
              (change)="onRamChange($event)"
              class="spec-select">
              <option value="">Todos</option>
              @for (ram of ramTypes(); track ram) {
                <option [value]="ram">{{ ram }} ({{ getRamCount(ram) }})</option>
              }
            </select>
          </div>
        </div>

        @if (isLoading()) {
          <div class="products-grid loading">
            @for (i of [1,2,3,4,5,6]; track i) {
              <div class="product-card skeleton">
                <div class="skeleton-image"></div>
                <div class="skeleton-content">
                  <div class="skeleton-line"></div>
                  <div class="skeleton-line short"></div>
                  <div class="skeleton-line"></div>
                </div>
              </div>
            }
          </div>
        } @else if (filteredProducts().length === 0) {
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <h2>No se encontraron productos</h2>
            <p>Intenta ajustar los filtros o busca con otros términos</p>
            <button class="btn btn-primary" (click)="clearFilters()">Ver todos los productos</button>
          </div>
        } @else {
          <div class="products-grid" role="list">
            @for (product of sortedProducts(); track product.id) {
              <article class="product-card" role="listitem">
                <div class="product-image-wrapper hardware-illustration-wrapper">
                  @if (isPlaceholderImage(product.imageUrl)) {
                    <img
                      [src]="getHardwareIllustration(product)"
                      [alt]="product.name"
                      class="hardware-illustration"
                      loading="lazy"
                    >
                  } @else {
                    <img
                      [src]="product.imageUrl"
                      [alt]="product.name"
                      class="product-image"
                      loading="lazy"
                    >
                  }
                  @if (product.stock === 0) {
                    <div class="out-of-stock-badge">Agotado</div>
                  } @else if (product.stock <= 5) {
                    <div class="low-stock-badge">Quedan {{ product.stock }}</div>
                  }
                </div>

                <div class="product-content">
                  <div class="product-meta">
                    <span class="product-category">{{ product.categoryName }}</span>
                    <span class="product-brand">{{ product.brand }}</span>
                  </div>

                  <h3 class="product-name">{{ product.name }}</h3>

                  <div class="product-specs" aria-label="Especificaciones técnicas">
                    @if (product.socketType) {
                      <span class="spec-badge socket">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M6 17h12" /><circle cx="8" cy="21" r="2" /><circle cx="16" cy="21" r="2" /></svg>
                        {{ product.socketType }}
                      </span>
                    }
                    @if (product.ramType) {
                      <span class="spec-badge ram">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M6 17h12" /><circle cx="8" cy="21" r="2" /><circle cx="16" cy="21" r="2" /></svg>
                        {{ product.ramType }}
                      </span>
                    }
                    @if (product.wattageDraw > 0) {
                      <span class="spec-badge wattage">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="12" y1="1" x2="12" y2="23" /><path d="M19 12H5" /></svg>
                        {{ product.wattageDraw }}W
                      </span>
                    }
                    @if (product.wattageProvided > 0) {
                      <span class="spec-badge psu">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                        {{ product.wattageProvided }}W
                      </span>
                    }
                  </div>

                  <div class="product-footer">
                    <div class="product-price">
                      <span class="price">{{ formatCurrency(product.price) }} MXN</span>
                    </div>

                    <button
                      class="btn btn-primary btn-add-cart"
                      [disabled]="product.stock === 0 || addingToCartId() === product.id"
                      (click)="addToCart(product)"
                      aria-label="{{ product.stock === 0 ? 'Producto agotado' : 'Agregar al carrito' }}"
                    >
                      @if (addingToCartId() === product.id) {
                        <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                          <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                        </svg>
                        Agregando...
                      } @else {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                          <circle cx="9" cy="21" r="1" />
                          <circle cx="20" cy="21" r="1" />
                          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                        </svg>
                        Agregar
                      }
                    </button>
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </main>
    </div>

    @if (sidebarOpen()) {
      <div class="sidebar-overlay" (click)="sidebarOpen.set(false)" aria-hidden="true"></div>
    }

    @if (showToast()) {
      <div class="toast toast-success" role="alert" aria-live="polite">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <span>{{ toastMessage() }}</span>
      </div>
    }
  `,
  styles: [`
    .catalog-page {
      display: flex;
      min-height: calc(100vh - 64px);
    }

    .catalog-sidebar {
      position: fixed;
      top: 64px;
      left: 0;
      bottom: 0;
      width: 280px;
      background: var(--bg-card);
      border-right: 1px solid var(--border-color);
      padding: 1.5rem;
      overflow-y: auto;
      z-index: 100;
      transform: translateX(-100%);
      transition: transform var(--transition-normal);
    }

    .catalog-sidebar.open {
      transform: translateX(0);
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-color);
    }

    .sidebar-header h2 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .sidebar-close {
      display: none;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border: none;
      background: var(--bg-input);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      cursor: pointer;
    }

    .sidebar-close svg {
      width: 20px;
      height: 20px;
    }

    .filter-section {
      margin-bottom: 1.5rem;
    }

    .filter-section h3 {
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      margin-bottom: 0.75rem;
    }

    .filter-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .filter-option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: var(--radius-md);
      transition: background var(--transition-fast);
    }

    .filter-option:hover {
      background: var(--bg-tertiary);
    }

    .filter-option input[type="radio"] {
      appearance: none;
      width: 18px;
      height: 18px;
      border: 2px solid var(--border-color);
      border-radius: 50%;
      margin-right: 0.75rem;
      position: relative;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .filter-option input[type="radio"]:checked {
      border-color: var(--accent-primary);
    }

    .filter-option input[type="radio"]:checked::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent-primary);
    }

    .filter-option span:first-of-type {
      flex: 1;
      color: var(--text-primary);
      font-size: 0.9375rem;
    }

    .filter-count {
      color: var(--text-muted);
      font-size: 0.8125rem;
    }

    .filter-checkbox {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: var(--radius-md);
      transition: background var(--transition-fast);
    }

    .filter-checkbox:hover {
      background: var(--bg-tertiary);
    }

    .filter-checkbox input[type="checkbox"] {
      appearance: none;
      width: 18px;
      height: 18px;
      border: 2px solid var(--border-color);
      border-radius: var(--radius-sm);
      position: relative;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .filter-checkbox input[type="checkbox"]:checked {
      background: var(--accent-primary);
      border-color: var(--accent-primary);
    }

    .filter-checkbox input[type="checkbox"]:checked::after {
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

    .catalog-main {
      flex: 1;
      margin-left: 0;
      padding: 2rem;
      min-width: 0;
    }

    .catalog-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .catalog-title-section h1 {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 0.25rem;
    }

    .catalog-subtitle {
      color: var(--text-secondary);
      font-size: 0.9375rem;
      margin: 0;
    }

    .catalog-toolbar {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .sidebar-toggle {
      display: none;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .sidebar-toggle:hover {
      border-color: var(--accent-primary);
      color: var(--accent-primary);
    }

    .sidebar-toggle svg {
      width: 18px;
      height: 18px;
    }

    .sort-select select {
      appearance: none;
      padding: 0.625rem 2.5rem 0.625rem 1rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.875rem;
      cursor: pointer;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.75rem center;
    }

    .sort-select select:focus {
      outline: none;
      border-color: var(--accent-primary);
    }

    /* Category Filter Chips - Glassmorphism */
    .category-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1rem;
      padding: 1rem;
      background: var(--bg-navbar);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.5rem 1rem;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-full);
      color: var(--text-secondary);
      font-size: 0.8125rem;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
      white-space: nowrap;
    }

    .chip:hover {
      border-color: var(--accent-primary);
      color: var(--accent-primary);
      background: var(--bg-hover);
    }

    .chip.active {
      background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
      border-color: transparent;
      color: var(--text-inverse);
    }

    .chip-count {
      background: var(--bg-secondary);
      padding: 0.125rem 0.5rem;
      border-radius: var(--radius-full);
      font-size: 0.6875rem;
      font-weight: 600;
    }

    .chip.active .chip-count {
      background: var(--text-inverse);
      color: var(--accent-primary);
    }

    /* Spec Quick Filters - Glassmorphism */
    .spec-filters {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.5rem;
      padding: 1rem;
      background: var(--bg-navbar);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
    }

    .spec-filter-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .spec-filter-group label {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-secondary);
      margin: 0;
      white-space: nowrap;
    }

    .spec-select {
      appearance: none;
      padding: 0.5rem 2rem 0.5rem 0.75rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.8125rem;
      cursor: pointer;
      min-width: 160px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.5rem center;
    }

    .spec-select:focus {
      outline: none;
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px rgb(34 211 238 / 0.2);
    }

    /* Products Grid - Max 3-4 columns */
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 1.5rem;
    }

    .product-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      overflow: hidden;
      transition: transform var(--transition-normal), box-shadow var(--transition-normal), border-color var(--transition-normal);
      display: flex;
      flex-direction: column;
    }

    .product-card:hover {
      border-color: var(--accent-primary);
      box-shadow: var(--shadow-xl), var(--shadow-glow-subtle);
      transform: translateY(-3px);
    }

    .product-image-wrapper {
      position: relative;
      aspect-ratio: 1;
      background: linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%);
      border-radius: var(--radius-xl) var(--radius-xl) 0 0;
      overflow: hidden;
      padding: 14px; /* internal padding for vitrina effect */
      box-shadow: var(--shadow-inner);
    }

    .product-image,
    .hardware-illustration {
      width: 100%;
      height: 100%;
      object-fit: contain; /* contain for vitrina showcase look */
      border-radius: var(--radius-lg);
      background: transparent;
      transition: transform var(--transition-slow);
    }

    .product-card:hover .product-image,
    .product-card:hover .hardware-illustration {
      transform: scale(1.04);
    }

    .out-of-stock-badge,
    .low-stock-badge {
      position: absolute;
      top: 1rem;
      right: 1rem;
      padding: 0.25rem 0.75rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
    }

    .out-of-stock-badge {
      background: var(--error-color);
      color: white;
    }

    .low-stock-badge {
      background: var(--warning-color);
      color: var(--bg-primary);
    }

    .product-content {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .product-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .product-category {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent-primary);
    }

    .product-brand {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
    }

    .product-name {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.75rem;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .product-specs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
      margin-bottom: 1rem;
    }

    .spec-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.25rem 0.5rem;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-full);
      font-size: 0.6875rem;
      font-weight: 500;
      color: var(--text-secondary);
      white-space: nowrap;
    }

    .spec-badge svg {
      width: 12px;
      height: 12px;
    }

    .spec-badge.socket { border-color: var(--accent-primary); color: var(--accent-primary); }
    .spec-badge.socket svg { color: var(--accent-primary); }
    .spec-badge.ram { border-color: var(--accent-secondary); color: var(--accent-secondary); }
    .spec-badge.ram svg { color: var(--accent-secondary); }
    .spec-badge.wattage { border-color: var(--warning-color); color: var(--warning-color); }
    .spec-badge.wattage svg { color: var(--warning-color); }
    .spec-badge.psu { border-color: var(--success-color); color: var(--success-color); }
    .spec-badge.psu svg { color: var(--success-color); }

    .product-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-top: auto;
    }

    .product-price {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
    }

    .price {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }

    .btn-add-cart {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.625rem 1rem;
      white-space: nowrap;
    }

    .btn-add-cart svg {
      width: 18px;
      height: 18px;
    }

    .btn-add-cart .spinner {
      animation: spin 1s linear infinite;
      width: 18px;
      height: 18px;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      text-align: center;
      color: var(--text-secondary);
    }

    .empty-state svg {
      width: 80px;
      height: 80px;
      color: var(--text-muted);
      margin-bottom: 1.5rem;
    }

    .empty-state h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
    }

    .empty-state p {
      margin: 0 0 1.5rem;
    }

    .sidebar-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 99;
    }

    .toast {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem 1.5rem;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xl);
      animation: slideIn 0.3s ease-out;
      z-index: 2000;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .toast-success {
      background: var(--success-color);
      color: white;
    }

    .toast svg {
      width: 22px;
      height: 22px;
      flex-shrink: 0;
    }

    /* Skeleton loading */
    .product-card.skeleton {
      pointer-events: none;
    }

    .skeleton-image {
      aspect-ratio: 1;
      background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }

    .skeleton-content {
      padding: 1.25rem;
    }

    .skeleton-line {
      height: 1rem;
      background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: var(--radius-md);
      margin-bottom: 0.5rem;
    }

    .skeleton-line.short {
      width: 60%;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    @media (max-width: 1024px) {
      .catalog-sidebar {
        position: fixed;
        top: 64px;
        left: 0;
        bottom: 0;
        width: 280px;
        z-index: 100;
        transform: translateX(-100%);
      }

      .catalog-sidebar.open {
        transform: translateX(0);
      }

      .sidebar-close {
        display: flex;
      }

      .catalog-main {
        margin-left: 0;
      }
    }

    @media (max-width: 768px) {
      .catalog-main {
        padding: 1rem;
      }

      .sidebar-toggle {
        display: flex;
      }

      .catalog-header {
        flex-direction: column;
        align-items: stretch;
      }

      .catalog-toolbar {
        justify-content: space-between;
      }

      .category-chips {
        gap: 0.375rem;
      }

      .chip {
        padding: 0.375rem 0.75rem;
        font-size: 0.75rem;
      }

      .chip-count {
        display: none;
      }

      .spec-filters {
        flex-direction: column;
        gap: 0.75rem;
        padding: 0.75rem;
      }

      .spec-filter-group {
        width: 100%;
      }

      .spec-select {
        flex: 1;
        min-width: 0;
      }

      .products-grid {
        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
        gap: 1rem;
      }

      .product-name {
        font-size: 0.875rem;
      }

      .spec-badge {
        font-size: 0.625rem;
        padding: 0.1875rem 0.375rem;
      }

      .price {
        font-size: 1.125rem;
      }
    }

    @media (max-width: 1024px) and (min-width: 769px) {
      .products-grid {
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      }
    }

    @media (min-width: 1400px) {
      .products-grid {
        grid-template-columns: repeat(4, 1fr);
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CatalogComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  protected readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly products = signal<Product[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly searchTerm = signal('');
  protected readonly selectedCategory = signal<string>('');
  protected readonly selectedSocket = signal<string>('');
  protected readonly selectedRam = signal<string>('');
  protected readonly inStockOnly = signal(false);
  protected readonly sortBy = signal<'name' | 'price-asc' | 'price-desc' | 'stock' | 'newest'>('name');
  protected readonly sidebarOpen = signal(false);
  protected readonly addingToCartId = signal<number | null>(null);
  protected readonly showToast = signal(false);
  protected readonly toastMessage = signal('');

  protected readonly sockets = computed(() => {
    const sockets = new Set<string>();
    this.products().forEach(p => {
      if (p.socketType) sockets.add(p.socketType);
    });
    return Array.from(sockets).sort();
  });

  protected readonly ramTypes = computed(() => {
    const rams = new Set<string>();
    this.products().forEach(p => {
      if (p.ramType) rams.add(p.ramType);
    });
    return Array.from(rams).sort();
  });

  protected readonly filteredProducts = computed(() => {
    let result = this.products();

    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    }

    if (this.selectedCategory()) {
      result = result.filter(p => p.categorySlug === this.selectedCategory());
    }

    if (this.selectedSocket()) {
      result = result.filter(p => p.socketType === this.selectedSocket());
    }

    if (this.selectedRam()) {
      result = result.filter(p => p.ramType === this.selectedRam());
    }

    if (this.inStockOnly()) {
      result = result.filter(p => p.stock > 0);
    }

    return result;
  });

  protected readonly sortedProducts = computed(() => {
    const products = [...this.filteredProducts()];
    switch (this.sortBy()) {
      case 'name':
        return products.sort((a, b) => a.name.localeCompare(b.name));
      case 'price-asc':
        return products.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return products.sort((a, b) => b.price - a.price);
      case 'stock':
        return products.sort((a, b) => b.stock - a.stock);
      case 'newest':
        return products.sort((a, b) => b.id - a.id);
      default:
        return products;
    }
  });

  protected readonly hasActiveFilters = computed(() =>
    this.searchTerm() || this.selectedCategory() || this.selectedSocket() || this.selectedRam() || this.inStockOnly()
  );

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();

    // Get search term from query params
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchTerm.set(params['search']);
      }
      if (params['category']) {
        this.selectedCategory.set(params['category']);
      }
    });
  }

  private loadProducts(): void {
    this.isLoading.set(true);
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products.set(products);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  private loadCategories(): void {
    // Categories are embedded in products, extract unique ones
    // For now, hardcode based on seed data
    this.categories.set([
      { id: 1, name: 'Procesadores', slug: 'procesadores', description: 'CPUs para tu PC', requiresCompatibilityCheck: true },
      { id: 2, name: 'Tarjetas Madre', slug: 'tarjetas-madre', description: 'Motherboards compatibles', requiresCompatibilityCheck: true },
      { id: 3, name: 'Memoria RAM', slug: 'memoria-ram', description: 'Módulos de memoria', requiresCompatibilityCheck: true },
      { id: 4, name: 'Tarjetas Gráficas', slug: 'tarjetas-graficas', description: 'GPUs para gaming y trabajo', requiresCompatibilityCheck: false },
      { id: 5, name: 'Fuentes de Poder', slug: 'fuentes-de-poder', description: 'PSU para alimentar tu build', requiresCompatibilityCheck: false },
      { id: 6, name: 'Periféricos', slug: 'perifericos', description: 'Accesorios y periféricos', requiresCompatibilityCheck: false }
    ]);
  }

  protected getCategoryCount(slug: string): number {
    return this.products().filter(p => p.categorySlug === slug && p.isActive).length;
  }

  protected getSocketCount(socket: string): number {
    return this.products().filter(p => p.socketType === socket && p.isActive).length;
  }

  protected getRamCount(ram: string): number {
    return this.products().filter(p => p.ramType === ram && p.isActive).length;
  }

  protected onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
    this.updateQueryParams();
  }

  protected onCategoryChange(slug: string): void {
    this.selectedCategory.set(slug);
    this.updateQueryParams();
  }

  protected onSocketChange(event: Event | string): void {
    const value = typeof event === 'string' ? event : (event.target as HTMLSelectElement).value;
    this.selectedSocket.set(value);
  }

  protected onRamChange(event: Event | string): void {
    const value = typeof event === 'string' ? event : (event.target as HTMLSelectElement).value;
    this.selectedRam.set(value);
  }

  protected onSortChange(): void {
    // Sort is handled by computed
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('');
    this.selectedSocket.set('');
    this.selectedRam.set('');
    this.inStockOnly.set(false);
    this.updateQueryParams();
  }

  protected addToCart(product: Product): void {
    if (product.stock === 0) return;

    this.addingToCartId.set(product.id);

    const request: AddToCartRequest = {
      productId: product.id,
      quantity: 1
    };

    this.cartService.addToCart(request).subscribe({
      next: () => {
        this.showToastMessage(`${product.name} agregado al carrito`);
        this.addingToCartId.set(null);
      },
      error: (err) => {
        this.showToastMessage(err.error?.error || 'Error al agregar al carrito');
        this.addingToCartId.set(null);
      }
    });
  }

  protected updateQueryParams(): void {
    const params: Record<string, string> = {};
    if (this.searchTerm()) params['search'] = this.searchTerm();
    if (this.selectedCategory()) params['category'] = this.selectedCategory();
    this.router.navigate(['/catalog'], { queryParams: params, queryParamsHandling: 'merge' });
  }

  protected showToastMessage(message: string): void {
    this.toastMessage.set(message);
    this.showToast.set(true);
    setTimeout(() => this.showToast.set(false), 3000);
  }

  protected formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  protected isPlaceholderImage(url: string): boolean {
    return url.includes('placehold.co');
  }

  protected getHardwareIllustration(product: Product): string {
    const slug = product.categorySlug;
    const brand = product.brand.toLowerCase();
    const name = product.name.toLowerCase();

    // CPUs
    if (slug === 'procesadores') {
      if (brand === 'amd') return '/hardware/cpu-amd.svg';
      if (brand === 'intel') return '/hardware/cpu-intel.svg';
      return '/hardware/cpu-amd.svg';
    }

    // Motherboards
    if (slug === 'tarjetas-madre') {
      return '/hardware/motherboard.svg';
    }

    // RAM
    if (slug === 'memoria-ram') {
      if (name.includes('ddr5')) return '/hardware/ram-ddr5.svg';
      return '/hardware/ram-ddr4.svg';
    }

    // GPUs
    if (slug === 'tarjetas-graficas') {
      if (brand === 'nvidia') return '/hardware/gpu-nvidia.svg';
      if (brand === 'amd') return '/hardware/gpu-amd.svg';
      return '/hardware/gpu-nvidia.svg';
    }

    // PSU
    if (slug === 'fuentes-de-poder') {
      return '/hardware/psu.svg';
    }

    // Peripherals
    if (slug === 'perifericos') {
      if (name.includes('mouse') || name.includes('ratón')) return '/hardware/mouse.svg';
      if (name.includes('teclado') || name.includes('keyboard')) return '/hardware/keyboard.svg';
      return '/hardware/mouse.svg';
    }

    return '/hardware/motherboard.svg';
  }
}

// Need to import ChangeDetectionStrategy
import { ChangeDetectionStrategy } from '@angular/core';