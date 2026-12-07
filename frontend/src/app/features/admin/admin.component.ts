import { Component, computed, effect, inject, signal, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AdminService } from '../../core/services/admin.service';
import { ProductService } from '../../core/services/product.service';
import { Product, CreateProductRequest, UpdateProductRequest } from '../../core/models/product.model';
import { Coupon, CreateCouponRequest, UpdateCouponRequest } from '../../core/models/coupon.model';
import { AdminMetrics, AuditLog, Category } from '../../core/models/admin.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="admin-page">
      <div class="admin-container">
        <header class="admin-header">
          <div class="header-content">
            <h1>Panel Administrativo</h1>
            <p class="header-subtitle">Gestión de productos, cupones y métricas</p>
          </div>
          <div class="header-actions">
            <a routerLink="/catalog" class="btn btn-ghost">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Ver Tienda
            </a>
          </div>
        </header>

        @if (isLoadingMetrics()) {
          <div class="kpi-skeleton">
            @for (i of [1,2,3]; track i) {
              <div class="kpi-card skeleton">
                <div class="skeleton-line"></div>
                <div class="skeleton-line short"></div>
              </div>
            }
          </div>
        } @else {
          <section class="kpi-section" aria-labelledby="kpi-heading">
            <h2 id="kpi-heading" class="section-title">KPIs Principales</h2>
            <div class="kpi-grid">
              <article class="kpi-card">
                <div class="kpi-icon conversion">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 20V10" />
                    <path d="M12 20V4" />
                    <path d="M6 20v-6" />
                  </svg>
                </div>
                <div class="kpi-content">
                  <span class="kpi-value">{{ metrics().conversionRate.toFixed(2) }}%</span>
                  <span class="kpi-label">Tasa de Conversión</span>
                </div>
              </article>

              <article class="kpi-card">
                <div class="kpi-icon abandonment">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12V7H5V7" />
                    <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                    <path d="M7 12h10" />
                    <line x1="12" y1="19" x2="12" y2="15" />
                    <polyline points="9 12 12 15 15 12" />
                  </svg>
                </div>
                <div class="kpi-content">
                  <span class="kpi-value">{{ metrics().cartAbandonmentRate.toFixed(2) }}%</span>
                  <span class="kpi-label">Abandono de Carrito</span>
                </div>
              </article>

              <article class="kpi-card">
                <div class="kpi-icon delivery">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div class="kpi-content">
                  <span class="kpi-value">{{ metrics().averageDeliveryDays.toFixed(1) }} días</span>
                  <span class="kpi-label">Tiempo Prom. Entrega</span>
                </div>
              </article>
            </div>
          </section>
        }

        <div class="admin-tabs" role="tablist" aria-label="Pestañas de administración">
          <button
            role="tab"
            [class.active]="activeTab() === 'products'"
            (click)="activeTab.set('products')"
            [attr.aria-selected]="activeTab() === 'products'"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M6 17h12" />
              <circle cx="8" cy="21" r="2" />
              <circle cx="16" cy="21" r="2" />
            </svg>
            Productos
            @if (productsLoading()) {
              <span class="tab-loading"></span>
            }
          </button>

          <button
            role="tab"
            [class.active]="activeTab() === 'coupons'"
            (click)="activeTab.set('coupons')"
            [attr.aria-selected]="activeTab() === 'coupons'"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12V7H5V7" />
              <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
              <path d="M7 12h10" />
              <path d="M7 16h8" />
              <path d="M12 14v-2" />
            </svg>
            Cupones
          </button>

          <button
            role="tab"
            [class.active]="activeTab() === 'audit'"
            (click)="activeTab.set('audit')"
            [attr.aria-selected]="activeTab() === 'audit'"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Bitácora de Auditoría
          </button>
        </div>

        <!-- Products Tab -->
        @if (activeTab() === 'products') {
          <section class="tab-panel" role="tabpanel" aria-label="Gestión de productos">
            <div class="panel-header">
              <h2>Gestión de Productos</h2>
              <button class="btn btn-primary" (click)="openProductModal()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Nuevo Producto
              </button>
            </div>

            @if (productsLoading()) {
              <div class="table-skeleton">
                @for (i of [1,2,3,4,5]; track i) {
                  <div class="skeleton-row"></div>
                }
              </div>
            } @else {
              <div class="table-wrapper">
                <table class="admin-table" role="grid">
                  <thead>
                    <tr>
                      <th scope="col">SKU</th>
                      <th scope="col">Nombre</th>
                      <th scope="col">Categoría</th>
                      <th scope="col">Precio</th>
                      <th scope="col">Stock</th>
                      <th scope="col">Socket</th>
                      <th scope="col">RAM</th>
                      <th scope="col">Watts</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (product of filteredProducts(); track product.id) {
                      <tr>
                        <td><code>{{ product.sku }}</code></td>
                        <td>
                          <div class="product-cell">
                            <img [src]="product.imageUrl" [alt]="" class="product-thumb" loading="lazy">
                            <span>{{ product.name }}</span>
                          </div>
                        </td>
                        <td>{{ product.categoryName }}</td>
                        <td>{{ formatCurrency(product.price) }} MXN</td>
                        <td>
                          <span [class]="product.stock === 0 ? 'stock-out' : (product.stock <= 5 ? 'stock-low' : '')">
                            {{ product.stock }}
                          </span>
                        </td>
                        <td>{{ product.socketType || '—' }}</td>
                        <td>{{ product.ramType || '—' }}</td>
                        <td>{{ product.wattageDraw > 0 ? product.wattageDraw + 'W' : (product.wattageProvided > 0 ? product.wattageProvided + 'W (PSU)' : '—') }}</td>
                        <td>
                          <span class="status-badge" [class.active]="product.isActive" [class.inactive]="!product.isActive">
                            {{ product.isActive ? 'Activo' : 'Inactivo' }}
                          </span>
                        </td>
                        <td>
                          <div class="action-buttons">
                            <button class="btn-icon" (click)="editProduct(product)" aria-label="Editar {{ product.name }}">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            <button class="btn-icon danger" (click)="confirmDeleteProduct(product)" aria-label="Eliminar {{ product.name }}">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </section>
        }

        <!-- Coupons Tab -->
        @if (activeTab() === 'coupons') {
          <section class="tab-panel" role="tabpanel" aria-label="Gestión de cupones">
            <div class="panel-header">
              <h2>Gestión de Cupones</h2>
              <button class="btn btn-primary" (click)="openCouponModal()">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Nuevo Cupón
              </button>
            </div>

            @if (couponsLoading()) {
              <div class="table-skeleton">
                @for (i of [1,2,3,4,5]; track i) {
                  <div class="skeleton-row"></div>
                }
              </div>
            } @else {
              <div class="table-wrapper">
                <table class="admin-table" role="grid">
                  <thead>
                    <tr>
                      <th scope="col">Código</th>
                      <th scope="col">Descuento</th>
                      <th scope="col">Usos</th>
                      <th scope="col">Expira</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (coupon of coupons(); track coupon.id) {
                      <tr>
                        <td><code>{{ coupon.code }}</code></td>
                        <td>{{ coupon.discountPercent }}%</td>
                        <td>{{ coupon.currentUses }} / {{ coupon.maxUses }}</td>
                        <td>{{ formatDate(coupon.expiresAt) }}</td>
                        <td>
                          <span class="status-badge" [class.valid]="coupon.isValid" [class.invalid]="!coupon.isValid">
                            {{ coupon.isValid ? 'Válido' : (coupon.isExpired ? 'Expirado' : (coupon.isMaxedOut ? 'Agotado' : 'Inactivo')) }}
                          </span>
                        </td>
                        <td>
                          <div class="action-buttons">
                            <button class="btn-icon danger" (click)="confirmDeleteCoupon(coupon)" aria-label="Eliminar cupón {{ coupon.code }}">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </section>
        }

        <!-- Audit Tab -->
        @if (activeTab() === 'audit') {
          <section class="tab-panel" role="tabpanel" aria-label="Bitácora de auditoría">
            <div class="panel-header">
              <h2>Bitácora de Auditoría</h2>
              <div class="audit-filters">
                <input
                  type="search"
                  [(ngModel)]="auditSearch"
                  (ngModelChange)="filterAuditLogs()"
                  class="filter-input"
                  placeholder="Buscar en bitácora..."
                  aria-label="Buscar en bitácora"
                >
              </div>
            </div>

            @if (auditLoading()) {
              <div class="table-skeleton">
                @for (i of [1,2,3,4,5]; track i) {
                  <div class="skeleton-row"></div>
                }
              </div>
            } @else {
              <div class="table-wrapper">
                <table class="admin-table" role="grid">
                  <thead>
                    <tr>
                      <th scope="col">Fecha</th>
                      <th scope="col">Usuario</th>
                      <th scope="col">Acción</th>
                      <th scope="col">Entidad</th>
                      <th scope="col">Detalles</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (log of filteredAuditLogs(); track log.id) {
                      <tr>
                        <td>{{ formatDate(log.createdAt) }}</td>
                        <td>{{ log.userEmail || 'Sistema' }}</td>
                        <td><span class="action-badge">{{ log.action }}</span></td>
                        <td>{{ log.entityName }}</td>
                        <td class="details-cell">{{ log.details }}</td>
                      </tr>
                    }
                    @if (filteredAuditLogs().length === 0) {
                      <tr>
                        <td colspan="5" class="empty-row">No hay registros de auditoría</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </section>
        }
      </div>

      <!-- Product Modal -->
      @if (showProductModal()) {
        <div class="modal-overlay" (click)="closeProductModal()" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
          <div class="modal-container product-modal" (click)="$event.stopPropagation()">
            <header class="modal-header">
              <h2 id="product-modal-title" class="modal-title">{{ editingProduct() ? 'Editar Producto' : 'Nuevo Producto' }}</h2>
              <button class="modal-close" (click)="closeProductModal()" aria-label="Cerrar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </header>
            <form [formGroup]="productForm" (ngSubmit)="saveProduct()" class="modal-body form">
              <div class="form-row">
                <div class="form-group">
                  <label for="p-sku" class="form-label">SKU *</label>
                  <input id="p-sku" type="text" formControlName="sku" class="form-input" placeholder="CPU-AMD-7800X3D">
                  @if (productForm.get('sku')?.invalid && productForm.get('sku')?.touched) {
                    <span class="form-error">SKU requerido</span>
                  }
                </div>
                <div class="form-group">
                  <label for="p-category" class="form-label">Categoría *</label>
                  <select id="p-category" formControlName="categoryId" class="form-select">
                    @for (cat of categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label for="p-name" class="form-label">Nombre *</label>
                <input id="p-name" type="text" formControlName="name" class="form-input" placeholder="AMD Ryzen 7 7800X3D">
                @if (productForm.get('name')?.invalid && productForm.get('name')?.touched) {
                  <span class="form-error">Nombre requerido</span>
                }
              </div>

              <div class="form-group">
                <label for="p-brand" class="form-label">Marca *</label>
                <input id="p-brand" type="text" formControlName="brand" class="form-input" placeholder="AMD">
                @if (productForm.get('brand')?.invalid && productForm.get('brand')?.touched) {
                  <span class="form-error">Marca requerida</span>
                }
              </div>

              <div class="form-group">
                <label for="p-description" class="form-label">Descripción</label>
                <textarea id="p-description" formControlName="description" class="form-textarea" rows="3" placeholder="Descripción del producto..."></textarea>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="p-price" class="form-label">Precio (MXN) *</label>
                  <input id="p-price" type="number" formControlName="price" class="form-input" placeholder="7899.00" step="0.01" min="0">
                  @if (productForm.get('price')?.invalid && productForm.get('price')?.touched) {
                    <span class="form-error">Precio requerido</span>
                  }
                </div>
                <div class="form-group">
                  <label for="p-stock" class="form-label">Stock *</label>
                  <input id="p-stock" type="number" formControlName="stock" class="form-input" placeholder="15" min="0">
                  @if (productForm.get('stock')?.invalid && productForm.get('stock')?.touched) {
                    <span class="form-error">Stock requerido</span>
                  }
                </div>
              </div>

              <div class="form-group">
                <label for="p-image" class="form-label">URL de Imagen</label>
                <input id="p-image" type="url" formControlName="imageUrl" class="form-input" placeholder="https://placehold.co/400x300/.../...?text=Producto">
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="p-socket" class="form-label">Socket Type</label>
                  <select id="p-socket" formControlName="socketType" class="form-select">
                    <option value="">— Ninguno —</option>
                    <option value="AM5">AM5</option>
                    <option value="LGA1700">LGA1700</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="p-ram" class="form-label">RAM Type</label>
                  <select id="p-ram" formControlName="ramType" class="form-select">
                    <option value="">— Ninguno —</option>
                    <option value="DDR4">DDR4</option>
                    <option value="DDR5">DDR5</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="p-wattage-draw" class="form-label">Consumo (Watts)</label>
                  <input id="p-wattage-draw" type="number" formControlName="wattageDraw" class="form-input" placeholder="120" min="0">
                </div>
                <div class="form-group">
                  <label for="p-wattage-provided" class="form-label">Potencia PSU (Watts)</label>
                  <input id="p-wattage-provided" type="number" formControlName="wattageProvided" class="form-input" placeholder="0" min="0">
                </div>
              </div>

              <div class="form-group checkbox-group">
                <label class="checkbox-wrapper">
                  <input type="checkbox" formControlName="isActive">
                  <span class="checkbox-custom"></span>
                  Producto Activo
                </label>
              </div>

              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="closeProductModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary" [disabled]="productForm.invalid || savingProduct()">
                  @if (savingProduct()) {
                    <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                    </svg>
                  } @else {
                    {{ editingProduct() ? 'Actualizar' : 'Crear' }}
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Coupon Modal -->
      @if (showCouponModal()) {
        <div class="modal-overlay" (click)="closeCouponModal()" role="dialog" aria-modal="true" aria-labelledby="coupon-modal-title">
          <div class="modal-container" (click)="$event.stopPropagation()">
            <header class="modal-header">
              <h2 id="coupon-modal-title" class="modal-title">Nuevo Cupón</h2>
              <button class="modal-close" (click)="closeCouponModal()" aria-label="Cerrar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </header>
            <form [formGroup]="couponForm" (ngSubmit)="saveCoupon()" class="modal-body form">
              <div class="form-row">
                <div class="form-group">
                  <label for="c-code" class="form-label">Código *</label>
                  <input id="c-code" type="text" formControlName="code" class="form-input" placeholder="BIENVENIDO10" style="text-transform: uppercase;">
                  @if (couponForm.get('code')?.invalid && couponForm.get('code')?.touched) {
                    <span class="form-error">Código requerido</span>
                  }
                </div>
                <div class="form-group">
                  <label for="c-discount" class="form-label">Descuento % *</label>
                  <input id="c-discount" type="number" formControlName="discountPercent" class="form-input" placeholder="10" min="1" max="100">
                  @if (couponForm.get('discountPercent')?.invalid && couponForm.get('discountPercent')?.touched) {
                    <span class="form-error">Descuento entre 1-100</span>
                  }
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="c-max-uses" class="form-label">Máx. Usos *</label>
                  <input id="c-max-uses" type="number" formControlName="maxUses" class="form-input" placeholder="100" min="1">
                  @if (couponForm.get('maxUses')?.invalid && couponForm.get('maxUses')?.touched) {
                    <span class="form-error">Máximo de usos requerido</span>
                  }
                </div>
                <div class="form-group">
                  <label for="c-expires" class="form-label">Expira *</label>
                  <input id="c-expires" type="datetime-local" formControlName="expiresAt" class="form-input">
                  @if (couponForm.get('expiresAt')?.invalid && couponForm.get('expiresAt')?.touched) {
                    <span class="form-error">Fecha de expiración requerida</span>
                  }
                </div>
              </div>

              <div class="form-group checkbox-group">
                <label class="checkbox-wrapper">
                  <input type="checkbox" formControlName="isActive">
                  <span class="checkbox-custom"></span>
                  Cupón Activo
                </label>
              </div>

              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="closeCouponModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary" [disabled]="couponForm.invalid || savingCoupon()">
                  @if (savingCoupon()) {
                    <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                    </svg>
                  } @else {
                    Crear Cupón
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Delete Confirmation Modal -->
      @if (showDeleteModal()) {
        <div class="modal-overlay" (click)="closeDeleteModal()" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div class="modal-container" (click)="$event.stopPropagation()">
            <header class="modal-header">
              <h2 id="delete-modal-title" class="modal-title">Confirmar Eliminación</h2>
            </header>
            <div class="modal-body">
              <p>¿Estás seguro de que deseas eliminar <strong>{{ deleteItemName() }}</strong>? Esta acción no se puede deshacer.</p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" (click)="closeDeleteModal()">Cancelar</button>
              <button class="btn btn-primary danger" (click)="confirmDelete()" [disabled]="deleting()">
                @if (deleting()) {
                  <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                  </svg>
                } @else {
                  Eliminar
                }
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-page {
      min-height: calc(100vh - 64px);
      padding: 2rem 1.5rem;
      background: var(--bg-body);
    }

    .admin-container {
      max-width: 1400px;
      margin: 0 auto;
    }

    .admin-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 2rem;
      background: var(--bg-navbar);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border-color);
      padding: 1.5rem;
      border-radius: var(--radius-xl);
    }

    .header-content h1 {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 0.25rem;
    }

    .header-subtitle {
      color: var(--text-secondary);
      margin: 0;
    }

    .section-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 1.5rem;
    }

    .kpi-section {
      margin-bottom: 2rem;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }

    .kpi-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: all var(--transition-fast);
    }

    .kpi-card:hover {
      border-color: var(--accent-primary);
      box-shadow: var(--shadow-lg), var(--shadow-glow-subtle);
      transform: translateY(-2px);
    }

    .kpi-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: var(--radius-lg);
      flex-shrink: 0;
    }

    .kpi-icon.conversion {
      background: linear-gradient(135deg, var(--accent-primary-alpha), var(--accent-secondary-alpha));
      color: var(--accent-primary);
    }

    .kpi-icon.abandonment {
      background: linear-gradient(135deg, var(--warning-alpha), var(--error-alpha));
      color: var(--warning-color);
    }

    .kpi-icon.delivery {
      background: linear-gradient(135deg, var(--info-alpha), var(--accent-primary-alpha));
      color: var(--info-color);
    }

    .kpi-icon svg {
      width: 28px;
      height: 28px;
    }

    .kpi-content {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .kpi-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .kpi-label {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .admin-tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.5rem;
      flex-wrap: wrap;
    }

    .admin-tabs button {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.25rem;
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-lg);
      color: var(--text-secondary);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
      position: relative;
    }

    .admin-tabs button:hover {
      background: var(--bg-tertiary);
      color: var(--text-primary);
    }

    .admin-tabs button.active {
      background: var(--accent-primary-alpha);
      color: var(--accent-primary);
      border-color: var(--accent-primary);
    }

    .admin-tabs button svg {
      width: 18px;
      height: 18px;
    }

    .tab-loading {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: currentColor;
      animation: pulse 1s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    .tab-panel {
      animation: fadeIn 0.2s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .panel-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.5rem;
      background: var(--bg-navbar);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 1rem 1.5rem;
    }

    .panel-header h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
    }

    .audit-filters {
      display: flex;
      gap: 0.75rem;
    }

    .filter-input {
      padding: 0.625rem 1rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.875rem;
      min-width: 250px;
    }

    .filter-input:focus {
      outline: none;
      border-color: var(--accent-primary);
    }

    .table-wrapper {
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
      background: var(--bg-card);
      overflow-x: auto;
    }

    .admin-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .admin-table th,
    .admin-table td {
      padding: 1rem;
      text-align: left;
      border-bottom: 1px solid var(--border-color);
    }

    .admin-table th {
      font-weight: 600;
      color: var(--text-primary);
      background: var(--bg-tertiary);
      white-space: nowrap;
    }

    .admin-table td {
      color: var(--text-secondary);
    }

    .admin-table tbody tr:hover {
      background: var(--bg-tertiary);
    }

    .admin-table code {
      font-family: 'SF Mono', monospace;
      font-size: 0.8125rem;
      background: var(--bg-tertiary);
      padding: 0.125rem 0.375rem;
      border-radius: var(--radius-sm);
    }

    .product-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .product-thumb {
      width: 40px;
      height: 40px;
      object-fit: contain;
      border-radius: var(--radius-sm);
      background: var(--bg-tertiary);
      padding: 4px;
      transition: transform var(--transition-fast);
    }

    .admin-table tbody tr:hover .product-thumb {
      transform: scale(1.1);
    }

    .stock-out {
      color: var(--error-color);
      font-weight: 600;
    }

    .stock-low {
      color: var(--warning-color);
      font-weight: 600;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.75rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: capitalize;
    }

    .status-badge.active { background: var(--success-alpha); color: var(--success-color); }
    .status-badge.inactive { background: var(--bg-tertiary); color: var(--text-muted); }
    .status-badge.valid { background: var(--success-alpha); color: var(--success-color); }
    .status-badge.invalid { background: var(--error-alpha); color: var(--error-color); }

    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }

    .btn-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: none;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .btn-icon:hover {
      background: var(--accent-primary-alpha);
      color: var(--accent-primary);
    }

    .btn-icon.danger:hover {
      background: rgba(239, 68, 68, 0.1);
      color: var(--error-color);
    }

    .btn-icon svg {
      width: 18px;
      height: 18px;
    }

    .action-badge {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      background: var(--accent-primary-alpha);
      color: var(--accent-primary);
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
    }

    .details-cell {
      max-width: 400px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-family: 'SF Mono', monospace;
      font-size: 0.8125rem;
    }

    .empty-row {
      text-align: center;
      color: var(--text-muted) !important;
      padding: 2rem !important;
    }

    .table-skeleton {
      padding: 1rem;
    }

    .skeleton-row {
      height: 56px;
      background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: var(--radius-md);
      margin: 0.5rem 1rem;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .kpi-skeleton {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .kpi-card.skeleton {
      padding: 1.5rem;
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      z-index: 2000;
      animation: fadeIn 0.2s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .product-modal {
      max-width: 700px;
      max-height: 90vh;
      width: 100%;
    }

    .modal-container {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xl), var(--shadow-glow);
      width: 100%;
      max-width: 500px;
      display: flex;
      flex-direction: column;
      animation: slideUp 0.25s ease-out;
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
    }

    .modal-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .modal-close {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: none;
      background: var(--bg-input);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .modal-close:hover {
      background: var(--error-color);
      color: white;
    }

    .modal-close svg {
      width: 20px;
      height: 20px;
    }

    .modal-body {
      padding: 1.5rem;
      overflow-y: auto;
      max-height: 60vh;
    }

    .form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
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

    .form-input,
    .form-select,
    .form-textarea {
      padding: 0.75rem 1rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      color: var(--text-primary);
      font-size: 0.9375rem;
      font-family: inherit;
      transition: all var(--transition-fast);
    }

    .form-input:focus,
    .form-select:focus,
    .form-textarea:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px var(--accent-primary-alpha);
    }

    .form-textarea {
      resize: vertical;
      min-height: 80px;
    }

    .form-error {
      font-size: 0.8125rem;
      color: var(--error-color);
    }

    .checkbox-group {
      margin-top: 0.5rem;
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

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding: 1rem 1.5rem 1.5rem;
      border-top: 1px solid var(--border-color);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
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

    .btn-primary.danger {
      background: linear-gradient(135deg, var(--error-color), #dc2626);
    }

    .btn-primary.danger:hover:not(:disabled) {
      background: linear-gradient(135deg, #dc2626, var(--error-color));
    }

    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover:not(:disabled) {
      background: var(--bg-primary);
      border-color: var(--accent-primary);
    }

    .btn-ghost {
      background: transparent;
      color: var(--text-secondary);
      border: 1px solid var(--border-color);
    }

    .btn-ghost:hover {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border-color: var(--accent-primary);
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

    @media (max-width: 1024px) {
      .kpi-grid {
        grid-template-columns: 1fr;
      }

      .admin-table th,
      .admin-table td {
        padding: 0.75rem;
      }
    }

    @media (max-width: 768px) {
      .admin-page {
        padding: 1rem;
      }

      .admin-header {
        flex-direction: column;
        align-items: stretch;
      }

      .panel-header {
        flex-direction: column;
        align-items: stretch;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .modal-container {
        margin: 1rem;
        max-height: calc(100vh - 2rem);
      }

      .product-modal {
        max-width: none;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly adminService = inject(AdminService);
  private readonly productService = inject(ProductService);

  protected readonly metrics = signal<AdminMetrics>({
    conversionRate: 0,
    cartAbandonmentRate: 0,
    averageDeliveryDays: 0,
    recentAuditLogs: []
  });
  protected readonly products = signal<Product[]>([]);
  protected readonly coupons = signal<Coupon[]>([]);
  protected readonly auditLogs = signal<AuditLog[]>([]);
  protected readonly categories = signal<Category[]>([
    { id: 1, name: 'Procesadores', slug: 'procesadores', description: 'CPUs para tu PC', requiresCompatibilityCheck: true },
    { id: 2, name: 'Tarjetas Madre', slug: 'tarjetas-madre', description: 'Motherboards compatibles', requiresCompatibilityCheck: true },
    { id: 3, name: 'Memoria RAM', slug: 'memoria-ram', description: 'Módulos de memoria', requiresCompatibilityCheck: true },
    { id: 4, name: 'Tarjetas Gráficas', slug: 'tarjetas-graficas', description: 'GPUs para gaming y trabajo', requiresCompatibilityCheck: false },
    { id: 5, name: 'Fuentes de Poder', slug: 'fuentes-de-poder', description: 'PSU para alimentar tu build', requiresCompatibilityCheck: false },
    { id: 6, name: 'Periféricos', slug: 'perifericos', description: 'Accesorios y periféricos', requiresCompatibilityCheck: false }
  ]);

  protected readonly isLoadingMetrics = signal(true);
  protected readonly productsLoading = signal(false);
  protected readonly couponsLoading = signal(false);
  protected readonly auditLoading = signal(false);
  protected readonly activeTab = signal<'products' | 'coupons' | 'audit'>('products');
  protected readonly auditSearch = signal('');

  protected readonly filteredProducts = computed(() => this.products());
  protected readonly filteredCoupons = computed(() => this.coupons());
  protected readonly filteredAuditLogs = computed(() => {
    const search = this.auditSearch().toLowerCase();
    if (!search) return this.auditLogs();
    return this.auditLogs().filter(log =>
      log.action.toLowerCase().includes(search) ||
      log.entityName.toLowerCase().includes(search) ||
      log.details.toLowerCase().includes(search) ||
      (log.userEmail?.toLowerCase().includes(search) ?? false)
    );
  });

  // Product Modal
  protected readonly showProductModal = signal(false);
  protected readonly editingProduct = signal<Product | null>(null);
  protected readonly savingProduct = signal(false);
  protected readonly productForm = this.fb.group({
    sku: ['', Validators.required],
    categoryId: [1, Validators.required],
    name: ['', Validators.required],
    brand: ['', Validators.required],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    imageUrl: [''],
    socketType: [''],
    ramType: [''],
    wattageDraw: [0, Validators.min(0)],
    wattageProvided: [0, Validators.min(0)],
    isActive: [true]
  });

  // Coupon Modal
  protected readonly showCouponModal = signal(false);
  protected readonly savingCoupon = signal(false);
  protected readonly couponForm = this.fb.group({
    code: ['', Validators.required],
    discountPercent: [0, [Validators.required, Validators.min(1), Validators.max(100)]],
    maxUses: [0, [Validators.required, Validators.min(1)]],
    expiresAt: ['', Validators.required],
    isActive: [true]
  });

  // Delete Modal
  protected readonly showDeleteModal = signal(false);
  protected readonly deleteItemType = signal<'product' | 'coupon' | null>(null);
  protected readonly deleteItemId = signal<number | null>(null);
  protected readonly deleteItemName = signal('');
  protected readonly deleting = signal(false);

  ngOnInit(): void {
    this.loadAllData();
  }

  private loadAllData(): void {
    this.loadMetrics();
    this.loadProducts();
    this.loadCoupons();
    this.loadAuditLogs();
  }

  private loadMetrics(): void {
    this.isLoadingMetrics.set(true);
    this.adminService.getMetrics().subscribe({
      next: (metrics) => {
        this.metrics.set(metrics);
        this.isLoadingMetrics.set(false);
      },
      error: () => {
        this.isLoadingMetrics.set(false);
      }
    });
  }

  private loadProducts(): void {
    this.productsLoading.set(true);
    this.adminService.getAllProducts().subscribe({
      next: (products) => {
        this.products.set(products);
        this.productsLoading.set(false);
      },
      error: () => {
        this.productsLoading.set(false);
      }
    });
  }

  private loadCoupons(): void {
    this.couponsLoading.set(true);
    this.adminService.getCoupons().subscribe({
      next: (coupons) => {
        this.coupons.set(coupons);
        this.couponsLoading.set(false);
      },
      error: () => {
        this.couponsLoading.set(false);
      }
    });
  }

  private loadAuditLogs(): void {
    this.auditLoading.set(true);
    this.adminService.getMetrics().subscribe({
      next: (metrics) => {
        this.auditLogs.set(metrics.recentAuditLogs);
        this.auditLoading.set(false);
      },
      error: () => {
        this.auditLoading.set(false);
      }
    });
  }

  protected filterAuditLogs(): void {
    // Filtering is handled by computed signal
  }

  // Product Modal
  protected openProductModal(product?: Product): void {
    if (product) {
      this.editingProduct.set(product);
      this.productForm.patchValue({
        sku: product.sku,
        categoryId: product.categoryId,
        name: product.name,
        brand: product.brand,
        description: product.description,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
        socketType: product.socketType || '',
        ramType: product.ramType || '',
        wattageDraw: product.wattageDraw,
        wattageProvided: product.wattageProvided,
        isActive: product.isActive
      });
    } else {
      this.editingProduct.set(null);
      this.productForm.reset({
        sku: '',
        categoryId: 1,
        name: '',
        brand: '',
        description: '',
        price: 0,
        stock: 0,
        imageUrl: '',
        socketType: '',
        ramType: '',
        wattageDraw: 0,
        wattageProvided: 0,
        isActive: true
      });
    }
    this.showProductModal.set(true);
  }

  protected closeProductModal(): void {
    this.showProductModal.set(false);
    this.editingProduct.set(null);
  }

  protected saveProduct(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.savingProduct.set(true);
    const data = this.productForm.value as CreateProductRequest | UpdateProductRequest;
    const editing = this.editingProduct();

    const request = editing
      ? this.productService.updateProduct(editing.id, data as UpdateProductRequest)
      : this.productService.createProduct(data as CreateProductRequest);

    request.subscribe({
      next: () => {
        this.loadProducts();
        this.closeProductModal();
        this.savingProduct.set(false);
      },
      error: () => {
        this.savingProduct.set(false);
      }
    });
  }

  protected editProduct(product: Product): void {
    this.openProductModal(product);
  }

  protected confirmDeleteProduct(product: Product): void {
    this.deleteItemType.set('product');
    this.deleteItemId.set(product.id);
    this.deleteItemName.set(product.name);
    this.showDeleteModal.set(true);
  }

  // Coupon Modal
  protected openCouponModal(): void {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 365);
    this.couponForm.reset({
      code: '',
      discountPercent: 10,
      maxUses: 100,
      expiresAt: tomorrow.toISOString().slice(0, 16),
      isActive: true
    });
    this.showCouponModal.set(true);
  }

  protected closeCouponModal(): void {
    this.showCouponModal.set(false);
  }

  protected saveCoupon(): void {
    if (this.couponForm.invalid) {
      this.couponForm.markAllAsTouched();
      return;
    }

    this.savingCoupon.set(true);
    const data = this.couponForm.value as CreateCouponRequest;

    this.adminService.createCoupon(data).subscribe({
      next: () => {
        this.loadCoupons();
        this.closeCouponModal();
        this.savingCoupon.set(false);
      },
      error: () => {
        this.savingCoupon.set(false);
      }
    });
  }

  protected confirmDeleteCoupon(coupon: Coupon): void {
    this.deleteItemType.set('coupon');
    this.deleteItemId.set(coupon.id);
    this.deleteItemName.set(coupon.code);
    this.showDeleteModal.set(true);
  }

  // Delete Modal
  protected closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.deleteItemType.set(null);
    this.deleteItemId.set(null);
    this.deleteItemName.set('');
  }

  protected confirmDelete(): void {
    const type = this.deleteItemType();
    const id = this.deleteItemId();
    if (!type || !id) return;

    this.deleting.set(true);

    const request = type === 'product'
      ? this.productService.deleteProduct(id)
      : this.adminService.deleteCoupon(id);

    request.subscribe({
      next: () => {
        if (type === 'product') this.loadProducts();
        else this.loadCoupons();
        this.closeDeleteModal();
        this.deleting.set(false);
      },
      error: () => {
        this.deleting.set(false);
      }
    });
  }

  protected formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  protected formatDate(dateString?: string): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

// Need to import ChangeDetectionStrategy
import { ChangeDetectionStrategy } from '@angular/core';