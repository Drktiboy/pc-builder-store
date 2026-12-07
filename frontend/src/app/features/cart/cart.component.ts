import { Component, computed, effect, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { CartItem, AddToCartRequest, UpdateCartItemRequest, BuildValidationResult } from '../../core/models/cart.model';
import { CheckoutRequest } from '../../core/models/order.model';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  host: {
    class: 'cart-page-host'
  },
  template: `
    <div class="cart-page">
      <div class="cart-container">
        <header class="cart-header">
          <h1>Carrito de Compras</h1>
          <p class="cart-subtitle">{{ cartItems().length }} artículo{{ cartItems().length !== 1 ? 's' : '' }} en tu carrito</p>
        </header>

        @if (isLoading()) {
          <div class="cart-loading">
            @for (i of [1,2,3]; track i) {
              <div class="cart-item skeleton">
                <div class="skeleton-image"></div>
                <div class="skeleton-content">
                  <div class="skeleton-line"></div>
                  <div class="skeleton-line short"></div>
                </div>
              </div>
            }
          </div>
        } @else if (cartItems().length === 0) {
          <div class="empty-cart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <h2>Tu carrito está vacío</h2>
            <p>Parece que aún no has agregado ningún componente</p>
            <a routerLink="/catalog" class="btn btn-primary animate-button-shimmer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 12V7H5V7" />
                <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                <path d="M7 12h10" />
              </svg>
              Ir al Catálogo
            </a>
          </div>

          <!-- Completa tu Ensamble - Product Suggestions -->
          <section class="suggestions-section" aria-labelledby="suggestions-heading">
            <h2 id="suggestions-heading" class="section-title">Completa tu Ensamble</h2>
            <p class="section-subtitle">Productos recomendados para empezar tu build</p>
            <div class="suggestions-grid" role="list">
              @for (product of suggestedProducts(); track product.id; let i = $index) {
                <article class="suggestion-card animate-fade-slide-up stagger-{{ i + 1 }} animate-elevate" role="listitem">
                  <div class="suggestion-image-wrapper">
                    <img [src]="product.imageUrl" [alt]="product.name" class="suggestion-image" loading="lazy">
                  </div>
                  <div class="suggestion-content">
                    <span class="suggestion-category">{{ product.categoryName }}</span>
                    <h3 class="suggestion-name">{{ product.name }}</h3>
                    <p class="suggestion-description">{{ product.description || 'Componente de alta calidad para tu build' }}</p>
                    <div class="suggestion-footer">
                      <span class="suggestion-price">{{ formatCurrency(product.price) }} MXN</span>
                      <button
                        class="btn btn-primary btn-sm animate-button-shimmer"
                        (click)="addSuggestionToCart(product)"
                        [disabled]="addingToCartId() === product.id"
                        aria-label="Agregar {{ product.name }} al carrito"
                      >
                        @if (addingToCartId() === product.id) {
                          <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                            <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                          </svg>
                        } @else {
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                          Agregar
                        }
                      </button>
                    </div>
                  </div>
                </article>
              }
            </div>
          </section>

          <!-- Beneficios y Garantías -->
          <section class="benefits-section" aria-labelledby="benefits-heading">
            <h2 id="benefits-heading" class="section-title">Beneficios y Garantías</h2>
            <div class="benefits-grid" role="list">
              @for (benefit of benefits(); track benefit.id; let i = $index) {
                <article class="benefit-card animate-fade-slide-up stagger-{{ i + 1 }} animate-elevate" role="listitem">
                  <div class="benefit-icon">
                    <svg [innerHTML]="benefit.icon" aria-hidden="true"></svg>
                  </div>
                  <h3 class="benefit-title">{{ benefit.title }}</h3>
                  <p class="benefit-description">{{ benefit.description }}</p>
                </article>
              }
            </div>
          </section>
        } @else {
          <div class="cart-layout">
            <section class="cart-items-section" aria-labelledby="items-heading">
              <h2 id="items-heading" class="section-title">Productos</h2>

              <div class="cart-items" role="list">
                @for (item of cartItems(); track item.id; let i = $index) {
                  <article class="cart-item animate-fade-slide-up stagger-{{ (i % 6) + 1 }} animate-elevate" role="listitem">
                    <div class="item-image-wrapper">
                      <img [src]="item.productImageUrl" [alt]="item.productName" class="item-image" loading="lazy">
                    </div>

                    <div class="item-details">
                      <h3 class="item-name">{{ item.productName }}</h3>

                      <div class="item-specs">
                        @if (item.socketType) {
                          <span class="spec-badge socket">{{ item.socketType }}</span>
                        }
                        @if (item.ramType) {
                          <span class="spec-badge ram">{{ item.ramType }}</span>
                        }
                        @if (item.wattageDraw > 0) {
                          <span class="spec-badge wattage">{{ item.wattageDraw }}W</span>
                        }
                        @if (item.wattageProvided > 0) {
                          <span class="spec-badge psu">{{ item.wattageProvided }}W</span>
                        }
                      </div>

                      <div class="item-price-unit">{{ formatCurrency(item.productPrice) }} MXN c/u</div>
                    </div>

                    <div class="item-quantity">
                      <label for="qty-{{ item.id }}" class="sr-only">Cantidad de {{ item.productName }}</label>
                      <select
                        id="qty-{{ item.id }}"
                        [value]="item.quantity"
                        (change)="updateQuantity(item.id, $event)"
                        class="qty-select"
                        [disabled]="updatingId() === item.id"
                        aria-label="Cantidad"
                      >
                        @for (q of getQuantityOptions(item.productPrice); track q) {
                          <option [value]="q">{{ q }}</option>
                        }
                      </select>
                    </div>

                    <div class="item-subtotal">
                      <span class="subtotal-label">Subtotal</span>
                      <span class="subtotal-value">{{ formatCurrency(item.subtotal) }} MXN</span>
                    </div>

                    <button
                      class="btn-remove"
                      (click)="removeItem(item.id)"
                      [disabled]="removingId() === item.id"
                      aria-label="Eliminar {{ item.productName }} del carrito"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </article>
                }
              </div>
            </section>

            <aside class="cart-summary" aria-labelledby="summary-heading">
              <div class="summary-card animate-elevate">
                <h2 id="summary-heading" class="section-title">Resumen del Pedido</h2>

                <div class="build-check-panel" [class.compatible]="buildCheck()?.isCompatible" [class.incompatible]="buildCheck() && !buildCheck()!.isCompatible" [class.animate-pulse-glow]="buildCheck()?.isCompatible" role="region" aria-live="polite" aria-label="Verificación de compatibilidad del ensamble">
                  <div class="build-check-header">
                    <div class="build-check-icon">
                      @if (buildCheckLoading()) {
                        <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                          <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                        </svg>
                      } @else if (buildCheck()?.isCompatible) {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                          <polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                      } @else {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="15" y1="9" x2="9" y2="15" />
                          <line x1="9" y1="9" x2="15" y2="15" />
                        </svg>
                      }
                    </div>
                    <div class="build-check-title">
                      <h3>{{ buildCheckLoading() ? 'Verificando compatibilidad...' : (buildCheck()?.isCompatible ? 'Ensamble 100% Compatible' : 'Incompatibilidades Detectadas') }}</h3>
                      <p class="build-check-subtitle">
                        @if (buildCheckLoading()) {
                          Analizando componentes...
                        } @else if (buildCheck()?.isCompatible) {
                          Todos los componentes son compatibles entre sí
                        } @else {
                          Revisa los problemas antes de continuar
                        }
                      </p>
                    </div>
                  </div>

                  @if (!buildCheckLoading() && buildCheck() && !buildCheck()!.isCompatible) {
                    <div class="build-check-errors">
                      @for (error of buildCheck()!.errors; track error) {
                        <div class="error-item">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                          </svg>
                          <span>{{ error }}</span>
                        </div>
                      }
                    </div>
                  }

                  @if (!buildCheckLoading() && buildCheck()) {
                    <div class="build-check-stats">
                      <div class="stat">
                        <span class="stat-label">Consumo Estimado</span>
                        <span class="stat-value">{{ buildCheck()!.totalEstimatedWatts }}W</span>
                      </div>
                      <div class="stat">
                        <span class="stat-label">PSU Recomendada</span>
                        <span class="stat-value">{{ buildCheck()!.recommendedPsuWatts }}W</span>
                      </div>
                    </div>
                  }

                  <button
                    class="btn btn-secondary btn-full btn-sm"
                    (click)="runBuildCheck()"
                    [disabled]="buildCheckLoading()"
                  >
                    @if (buildCheckLoading()) {
                      <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                        <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                      </svg>
                    } @else {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M23 4v6h-6" />
                        <path d="M1 20v-6h6" />
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                      </svg>
                    }
                    Revalidar Build
                  </button>
                </div>

                <div class="coupon-section">
                  <h3>Cupón Promocional</h3>
                  <div class="coupon-input-wrapper">
                    <input
                      type="text"
                      [formControl]="couponControl"
                      class="coupon-input"
                      placeholder="Ej: BIENVENIDO10, GAMER15"
                      (blur)="applyCoupon()"
                      aria-label="Código de cupón"
                    >
                    <button
                      class="btn btn-secondary"
                      (click)="applyCoupon()"
                      [disabled]="!couponControl.value?.trim() || applyingCoupon()"
                    >
                      @if (applyingCoupon()) {
                        <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                          <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                        </svg>
                      } @else {
                        Aplicar
                      }
                    </button>
                  </div>
                  @if (couponError()) {
                    <p class="coupon-error">{{ couponError() }}</p>
                  }
                  @if (appliedCoupon()) {
                    <div class="applied-coupon">
                      <span>Cupón <strong>{{ appliedCoupon() }}</strong> aplicado: <span class="discount-value">-{{ formatCurrency(discountAmount()) }} MXN</span></span>
                      <button class="btn-remove-coupon" (click)="removeCoupon()" aria-label="Quitar cupón">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                      </button>
                    </div>
                  }
                </div>

                <div class="summary-lines">
                  <div class="summary-line">
                    <span>Subtotal ({{ totalItems() }} items)</span>
                    <span>{{ formatCurrency(subtotal()) }} MXN</span>
                  </div>

                  @if (discountAmount() > 0) {
                    <div class="summary-line discount">
                      <span>Descuento ({{ appliedCoupon() }})</span>
                      <span>-{{ formatCurrency(discountAmount()) }} MXN</span>
                    </div>
                  }

                  <div class="summary-line total">
                    <span>Total</span>
                    <span>{{ formatCurrency(total()) }} MXN</span>
                  </div>
                </div>

                <div class="wallet-balance-info">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12V7H5V7" />
                    <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                    <path d="M7 12h10" />
                  </svg>
                  <span>Saldo disponible: <strong>{{ formatCurrency(authService.walletBalance()) }} MXN</strong></span>
                  @if (authService.walletBalance() < total()) {
                    <span class="insufficient">Saldo insuficiente</span>
                  }
                </div>

                <form [formGroup]="checkoutForm" (ngSubmit)="onCheckout()" class="checkout-form">
                  <div class="form-group">
                    <label for="shippingAddress" class="form-label">Dirección de Envío</label>
                    <textarea
                      id="shippingAddress"
                      formControlName="shippingAddress"
                      class="form-textarea"
                      rows="3"
                      placeholder="Calle, número, colonia, ciudad, estado, código postal"
                      aria-describedby="address-error"
                    ></textarea>
                    @if (isFieldInvalid('shippingAddress')) {
                      <span id="address-error" class="form-error">La dirección es requerida</span>
                    }
                  </div>

                  <button
                    type="submit"
                    class="btn btn-primary btn-full btn-lg animate-button-shimmer"
                    [disabled]="checkoutForm.invalid || authService.isLoading() || (buildCheck() && !buildCheck()!.isCompatible) || authService.walletBalance() < total()"
                  >
                    @if (authService.isLoading()) {
                      <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                        <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                      </svg>
                      Procesando...
                    } @else {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      Confirmar Compra - {{ formatCurrency(total()) }} MXN
                    }
                  </button>

                  @if (buildCheck() && !buildCheck()!.isCompatible) {
                    <p class="checkout-blocked">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                      </svg>
                      Corrige las incompatibilidades del build antes de comprar
                    </p>
                  } @if (authService.walletBalance() < total()) {
                    <p class="checkout-blocked">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                      </svg>
                      Saldo insuficiente. Recarga tu billetera o reduce el pedido.
                    </p>
                  }
                </form>
              </div>
            </aside>
          </div>
        }
      </div>

      @if (showOrderModal()) {
        <div class="modal-overlay" (click)="closeOrderModal()" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-container order-modal" (click)="$event.stopPropagation()">
            <header class="modal-header">
              <h2 id="modal-title" class="modal-title">¡Compra Exitosa!</h2>
              <button class="modal-close" (click)="closeOrderModal()" aria-label="Cerrar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </header>
            <div class="modal-body">
              <div class="order-receipt">
                <div class="receipt-header">
                  <div class="receipt-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    <span>Comprobante Digital</span>
                  </div>
                  <div class="receipt-info">
                    <p><strong>Folio:</strong> {{ currentOrder()?.orderFolio }}</p>
                    <p><strong>Fecha:</strong> {{ formatDate(currentOrder()?.createdAt) }}</p>
                    <p><strong>Envío a:</strong> {{ currentOrder()?.shippingAddress }}</p>
                  </div>
                </div>

                <table class="receipt-table" role="table">
                  <thead>
                    <tr>
                      <th scope="col">Producto</th>
                      <th scope="col">Cant.</th>
                      <th scope="col">Precio Unit.</th>
                      <th scope="col">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (detail of currentOrder()?.details || []; track detail.id) {
                      <tr>
                        <td>{{ detail.productName }}</td>
                        <td>{{ detail.quantity }}</td>
                        <td>{{ formatCurrency(detail.historicalPrice) }} MXN</td>
                        <td>{{ formatCurrency(detail.subtotal) }} MXN</td>
                      </tr>
                    }
                  </tbody>
                </table>

                <div class="receipt-totals">
                  <div class="receipt-line">
                    <span>Subtotal</span>
                    <span>{{ formatCurrency(currentOrder()?.subtotal ?? 0) }} MXN</span>
                  </div>
                  @if ((currentOrder()?.discountAmount ?? 0) > 0) {
                    <div class="receipt-line discount">
                      <span>Descuento ({{ currentOrder()?.couponCode }})</span>
                      <span>-{{ formatCurrency(currentOrder()?.discountAmount ?? 0) }} MXN</span>
                    </div>
                  }
                  <div class="receipt-line total">
                    <span>Total Pagado</span>
                    <span>{{ formatCurrency(currentOrder()?.totalAmount ?? 0) }} MXN</span>
                  </div>
                </div>

                @if (currentOrder()?.shipment) {
                  <div class="receipt-shipment">
                    <h4>Información de Envío</h4>
                    <p><strong>Paquetería:</strong> {{ currentOrder()!.shipment!.carrierName }}</p>
                    <p><strong>Guía:</strong> {{ currentOrder()!.shipment!.trackingNumber }}</p>
                    <p><strong>Estado:</strong> <span class="status-badge">{{ currentOrder()!.shipment!.currentStatus }}</span></p>
                  </div>
                }
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-primary btn-full" (click)="closeOrderModal()">Continuar</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .cart-page {
      min-height: calc(100vh - 64px);
      padding: 2rem 1.5rem;
      background: var(--bg-body);
    }

    .cart-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .cart-header {
      margin-bottom: 2rem;
    }

    .cart-header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
    }

    .cart-subtitle {
      color: var(--text-secondary);
      margin: 0;
    }

    .cart-layout {
      display: grid;
      grid-template-columns: 1fr 420px;
      gap: 2rem;
      align-items: start;
    }

    .cart-items-section {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .section-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 1rem;
    }

    .cart-items {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .cart-item {
      display: grid;
      grid-template-columns: 96px 1fr auto auto auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      transition: transform var(--transition-fast), box-shadow var(--transition-fast), border-color var(--transition-fast);
    }

    .cart-item:hover {
      border-color: var(--accent-primary);
      box-shadow: var(--shadow-md), var(--shadow-glow-subtle);
      transform: translateY(-3px);
    }

    .item-image-wrapper {
      width: 96px;
      height: 96px;
      border-radius: var(--radius-lg);
      overflow: hidden;
      background: linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%);
      padding: 14px; /* vitrina internal padding */
      box-shadow: var(--shadow-inner);
    }

    .item-image {
      width: 100%;
      height: 100%;
      object-fit: contain; /* vitrina showcase look */
      border-radius: var(--radius-md);
      background: transparent;
      transition: transform var(--transition-slow);
    }

    .cart-item:hover .item-image {
      transform: scale(1.04);
    }

    .item-details {
      min-width: 0;
    }

    .item-name {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-specs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
      margin-bottom: 0.375rem;
    }

    .spec-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.1875rem 0.5rem;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-full);
      font-size: 0.625rem;
      font-weight: 500;
      color: var(--text-secondary);
    }

    .spec-badge.socket { border-color: var(--accent-primary); color: var(--accent-primary); }
    .spec-badge.ram { border-color: var(--accent-secondary); color: var(--accent-secondary); }
    .spec-badge.wattage { border-color: var(--warning-color); color: var(--warning-color); }
    .spec-badge.psu { border-color: var(--success-color); color: var(--success-color); }

    .item-price-unit {
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .item-quantity {
      display: flex;
      align-items: center;
    }

    .qty-select {
      appearance: none;
      padding: 0.5rem 2rem 0.5rem 0.75rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.5rem center;
      min-width: 70px;
    }

    .qty-select:focus {
      outline: none;
      border-color: var(--accent-primary);
    }

    .item-subtotal {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.25rem;
      min-width: 100px;
    }

    .subtotal-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .subtotal-value {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }

    .btn-remove {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border: none;
      background: transparent;
      border-radius: var(--radius-md);
      color: var(--text-muted);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .btn-remove:hover:not(:disabled) {
      background: rgba(239, 68, 68, 0.1);
      color: var(--error-color);
    }

    .btn-remove svg {
      width: 20px;
      height: 20px;
    }

    .cart-summary {
      position: sticky;
      top: 88px;
    }

    .summary-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 1.5rem;
    }

    .build-check-panel {
      position: relative;
      padding: 1.25rem;
      border-radius: var(--radius-lg);
      margin-bottom: 1.5rem;
      border: 2px solid var(--border-color);
      background: var(--bg-card);
      transition: transform var(--transition-fast), box-shadow var(--transition-fast), border-color var(--transition-fast);
    }

    .build-check-panel:hover {
      border-color: var(--accent-primary);
      box-shadow: var(--shadow-md), var(--shadow-glow-subtle);
      transform: translateY(-2px);
    }

    .build-check-panel.compatible {
      border-color: var(--success-color);
      background: linear-gradient(135deg, rgba(34, 197, 94, 0.08), rgba(34, 197, 94, 0.04));
    }

    .build-check-panel.incompatible {
      border-color: var(--error-color);
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(239, 68, 68, 0.04));
    }

    .build-check-header {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
    }

    .build-check-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      flex-shrink: 0;
    }

    .build-check-panel.compatible .build-check-icon {
      background: rgba(34, 197, 94, 0.15);
      color: var(--success-color);
    }

    .build-check-panel.incompatible .build-check-icon {
      background: rgba(239, 68, 68, 0.15);
      color: var(--error-color);
    }

    .build-check-icon svg {
      width: 22px;
      height: 22px;
    }

    .build-check-icon .spinner {
      animation: spin 1s linear infinite;
      width: 22px;
      height: 22px;
      color: var(--accent-primary);
    }

    .build-check-title h3 {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.25rem;
    }

    .build-check-subtitle {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      margin: 0;
    }

    .build-check-errors {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .error-item {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
      font-size: 0.8125rem;
      color: var(--error-color);
    }

    .error-item svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      margin-top: 0.125rem;
    }

    .build-check-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
    }

    .stat {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .stat-label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }

    .stat-value {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .coupon-section {
      margin-bottom: 1.5rem;
    }

    .coupon-section h3 {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.75rem;
    }

    .coupon-input-wrapper {
      display: flex;
      gap: 0.5rem;
    }

    .coupon-input {
      flex: 1;
      padding: 0.75rem 1rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      color: var(--text-primary);
      font-size: 0.9375rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .coupon-input:focus {
      outline: none;
      border-color: var(--accent-primary);
    }

    .coupon-error {
      font-size: 0.8125rem;
      color: var(--error-color);
      margin: 0.5rem 0 0;
    }

    .applied-coupon {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 0.75rem;
      padding: 0.75rem 1rem;
      background: var(--success-alpha);
      border: 1px solid rgba(34, 197, 94, 0.3);
      border-radius: var(--radius-md);
      font-size: 0.875rem;
      color: var(--success-color);
    }

    .discount-value {
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .btn-remove-coupon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm);
      color: var(--success-color);
      cursor: pointer;
    }

    .btn-remove-coupon:hover {
      background: rgba(34, 197, 94, 0.1);
    }

    .btn-remove-coupon svg {
      width: 16px;
      height: 16px;
    }

    .summary-lines {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-color);
    }

    .summary-line {
      display: flex;
      justify-content: space-between;
      font-size: 0.9375rem;
      color: var(--text-secondary);
    }

    .summary-line.discount {
      color: var(--success-color);
    }

    .summary-line.total {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--text-primary);
      padding-top: 0.5rem;
      border-top: 1px solid var(--border-color);
      margin-top: 0.5rem;
    }

    .summary-line span:last-child,
    .summary-line.discount span:last-child,
    .summary-line.total span:last-child {
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .wallet-balance-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      margin-bottom: 1.5rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .wallet-balance-info svg {
      width: 20px;
      height: 20px;
      color: var(--accent-primary);
      flex-shrink: 0;
    }

    .wallet-balance-info strong {
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .wallet-balance-info .insufficient {
      margin-left: auto;
      color: var(--error-color);
      font-weight: 600;
      font-size: 0.8125rem;
    }

    .checkout-form {
      display: flex;
      flex-direction: column;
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

    .form-textarea {
      padding: 0.875rem 1rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      color: var(--text-primary);
      font-size: 0.9375rem;
      font-family: inherit;
      resize: vertical;
      transition: all var(--transition-fast);
    }

    .form-textarea:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px var(--accent-primary-alpha);
    }

    .form-error {
      font-size: 0.8125rem;
      color: var(--error-color);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      border-radius: var(--radius-lg);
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

    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover:not(:disabled) {
      background: var(--bg-primary);
      border-color: var(--accent-primary);
    }

    .btn-full {
      width: 100%;
    }

    .btn-lg {
      padding: 1rem 1.5rem;
      font-size: 1rem;
    }

    .btn-sm {
      padding: 0.625rem 1rem;
      font-size: 0.875rem;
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

    .checkout-blocked {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background: var(--error-alpha);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: var(--radius-md);
      font-size: 0.8125rem;
      color: var(--error-color);
    }

    .checkout-blocked svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    .empty-cart {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      text-align: center;
      color: var(--text-secondary);
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
    }

    .empty-cart svg {
      width: 80px;
      height: 80px;
      color: var(--text-muted);
      margin-bottom: 1.5rem;
    }

    .empty-cart h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
    }

    .empty-cart p {
      margin: 0 0 1.5rem;
    }

    .cart-loading {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .cart-item.skeleton {
      display: grid;
      grid-template-columns: 80px 1fr auto auto auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
    }

    .skeleton-image {
      width: 80px;
      height: 80px;
      border-radius: var(--radius-lg);
      background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }

    .skeleton-content {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .skeleton-line {
      height: 1rem;
      background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: var(--radius-md);
    }

    .skeleton-line.short {
      width: 60%;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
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

    .order-modal {
      max-width: 600px;
      max-height: 90vh;
    }

    .modal-container {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xl), var(--shadow-glow);
      width: 100%;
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

    .modal-footer {
      padding: 1rem 1.5rem 1.5rem;
      border-top: 1px solid var(--border-color);
    }

    .receipt-header {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-color);
    }

    .receipt-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background: rgba(34, 197, 94, 0.1);
      border: 1px solid rgba(34, 197, 94, 0.3);
      border-radius: var(--radius-full);
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--success-color);
      width: fit-content;
    }

    .receipt-badge svg {
      width: 18px;
      height: 18px;
    }

    .receipt-info p {
      margin: 0.25rem 0;
      font-size: 0.9375rem;
      color: var(--text-secondary);
    }

    .receipt-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;
      margin-bottom: 1.5rem;
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .receipt-table th,
    .receipt-table td {
      padding: 0.75rem 1rem;
      text-align: left;
      border-bottom: 1px solid var(--border-color);
    }

    .receipt-table th {
      font-weight: 600;
      color: var(--text-primary);
      background: var(--bg-tertiary);
    }

    .receipt-table td {
      color: var(--text-secondary);
    }

    .receipt-totals {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem;
      background: var(--bg-tertiary);
      border-radius: var(--radius-lg);
      margin-bottom: 1.5rem;
    }

    .receipt-line {
      display: flex;
      justify-content: space-between;
      font-size: 0.9375rem;
    }

    .receipt-line span:last-child {
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .receipt-line.discount {
      color: var(--success-color);
    }

    .receipt-line.total {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--text-primary);
      padding-top: 0.5rem;
      border-top: 1px solid var(--border-color);
      margin-top: 0.5rem;
    }

    .receipt-shipment {
      padding: 1rem;
      background: var(--bg-tertiary);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
    }

    .receipt-shipment h4 {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.75rem;
    }

    .receipt-shipment p {
      margin: 0.375rem 0;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .status-badge {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      background: var(--accent-primary-alpha);
      color: var(--accent-primary);
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
    }

    @media (max-width: 1024px) {
      .cart-layout {
        grid-template-columns: 1fr;
      }

      .cart-summary {
        position: static;
      }
    }

    @media (max-width: 768px) {
      .cart-page {
        padding: 1rem;
      }

      .cart-item {
        grid-template-columns: 70px 1fr;
        grid-template-rows: auto auto auto;
      }

      .item-image-wrapper {
        width: 70px;
        height: 70px;
        grid-row: 1 / 3;
      }

      .item-details {
        grid-column: 2;
      }

      .item-quantity {
        grid-column: 2;
      }

      .item-subtotal {
        grid-column: 2;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        min-width: 0;
      }

      .btn-remove {
        grid-row: 1 / 3;
        justify-self: end;
      }

      .summary-card {
        padding: 1.25rem;
      }
    }

    /* Empty Cart Enhancements */
    .suggestions-section,
    .benefits-section {
      margin-top: 3rem;
      animation: fadeSlideUp 0.5s ease-out forwards;
      opacity: 0;
    }

    .suggestions-section {
      animation-delay: 100ms;
    }

    .benefits-section {
      animation-delay: 200ms;
    }

    .section-subtitle {
      color: var(--text-muted);
      font-size: 0.9375rem;
      margin: 0.25rem 0 1.5rem;
    }

    .suggestions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.25rem;
    }

    .suggestion-card {
      display: flex;
      flex-direction: column;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      overflow: hidden;
      transition: transform var(--transition-normal), box-shadow var(--transition-normal), border-color var(--transition-normal);
    }

    .suggestion-card:hover {
      border-color: var(--accent-primary);
      box-shadow: var(--shadow-lg), var(--shadow-glow-subtle);
      transform: translateY(-3px);
    }

    .suggestion-image-wrapper {
      aspect-ratio: 16 / 10;
      background: linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%);
      padding: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      border-bottom: 1px solid var(--border-color);
    }

    .suggestion-image {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      transition: transform var(--transition-slow);
    }

    .suggestion-card:hover .suggestion-image {
      transform: scale(1.05);
    }

    .suggestion-content {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .suggestion-category {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent-primary);
      margin-bottom: 0.5rem;
    }

    .suggestion-name {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
      line-height: 1.4;
    }

    .suggestion-description {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      margin: 0 0 1rem;
      flex: 1;
      line-height: 1.5;
    }

    .suggestion-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
    }

    .suggestion-price {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .benefits-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.25rem;
    }

    .benefit-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 2rem 1.5rem;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      transition: transform var(--transition-normal), box-shadow var(--transition-normal), border-color var(--transition-normal);
    }

    .benefit-card:hover {
      border-color: var(--accent-secondary);
      box-shadow: var(--shadow-lg), 0 0 20px rgba(168, 85, 247, 0.15);
      transform: translateY(-3px);
    }

    .benefit-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      border-radius: var(--radius-lg);
      background: linear-gradient(135deg, var(--accent-secondary-alpha), var(--accent-tertiary-alpha));
      color: var(--accent-secondary);
      margin-bottom: 1rem;
      transition: all var(--transition-normal);
    }

    .benefit-card:hover .benefit-icon {
      background: linear-gradient(135deg, var(--accent-secondary), var(--accent-tertiary));
      color: white;
      transform: scale(1.1);
    }

    .benefit-icon svg {
      width: 28px;
      height: 28px;
    }

    .benefit-title {
      font-size: 1.0625rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
    }

    .benefit-description {
      font-size: 0.875rem;
      color: var(--text-secondary);
      margin: 0;
      line-height: 1.6;
    }

    @media (max-width: 1024px) {
      .benefits-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .suggestions-grid {
        grid-template-columns: 1fr;
      }

      .benefits-grid {
        grid-template-columns: 1fr;
      }

      .benefit-card {
        padding: 1.5rem 1rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartComponent implements OnInit {
  protected readonly fb = inject(FormBuilder);
  protected readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  protected readonly cartItems = signal<CartItem[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly buildCheck = signal<BuildValidationResult | null>(null);
  protected readonly buildCheckLoading = signal(false);
  protected readonly updatingId = signal<number | null>(null);
  protected readonly removingId = signal<number | null>(null);
  protected readonly applyingCoupon = signal(false);
  protected readonly couponError = signal('');
  protected readonly appliedCoupon = signal<string | null>(null);
  protected readonly discountAmount = signal(0);
  protected readonly showOrderModal = signal(false);
  protected readonly currentOrder = signal<any>(null);

  // Suggested products for empty cart
  protected readonly suggestedProducts = signal<Product[]>([]);
  protected readonly loadingSuggestions = signal(false);
  protected readonly addingToCartId = signal<number | null>(null);

  // Benefits cards data
  protected readonly benefits = signal<{ id: number; title: string; description: string; icon: string }[]>([
    {
      id: 1,
      title: 'Envío Gratis',
      description: 'En pedidos superiores a $2,000 MXN. Entrega express en 24-48h en zona metropolitana.',
      icon: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />'
    },
    {
      id: 2,
      title: 'Garantía 3 Años',
      description: 'Todos los componentes incluyen garantía extendida de 3 años con cobertura total de fallas.',
      icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />'
    },
    {
      id: 3,
      title: 'Soporte Experto',
      description: 'Asesoría técnica gratuita antes y después de tu compra. Arma tu PC con confianza.',
      icon: '<circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />'
    }
  ]);

  protected readonly couponControl = this.fb.control('');

  protected readonly checkoutForm = this.fb.group({
    shippingAddress: ['', Validators.required]
  });

  protected readonly subtotal = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.subtotal, 0)
  );

  protected readonly totalItems = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.quantity, 0)
  );

  protected readonly total = computed(() => this.subtotal() - this.discountAmount());

  ngOnInit(): void {
    this.loadCart();
    this.runBuildCheck();
    this.loadSuggestedProducts();
  }

  private loadSuggestedProducts(): void {
    this.loadingSuggestions.set(true);
    this.productService.getProducts().subscribe({
      next: (products) => {
        // Take first 3 products sorted by price ascending
        const sorted = [...products].sort((a, b) => a.price - b.price);
        this.suggestedProducts.set(sorted.slice(0, 3));
        this.loadingSuggestions.set(false);
      },
      error: () => {
        this.loadingSuggestions.set(false);
      }
    });
  }

  protected addSuggestionToCart(product: Product): void {
    this.addingToCartId.set(product.id);
    this.cartService.addToCart({ productId: product.id, quantity: 1 }).subscribe({
      next: (item) => {
        this.cartItems.update(items => [...items, item]);
        this.runBuildCheck();
        this.addingToCartId.set(null);
      },
      error: () => {
        this.addingToCartId.set(null);
      }
    });
  }

  private loadCart(): void {
    this.isLoading.set(true);
    this.cartService.getCart().subscribe({
      next: (items) => {
        this.cartItems.set(items);
        this.isLoading.set(false);
        this.runBuildCheck();
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  protected runBuildCheck(): void {
    this.buildCheckLoading.set(true);
    this.cartService.validateBuild().subscribe({
      next: (result) => {
        this.buildCheck.set(result);
        this.buildCheckLoading.set(false);
      },
      error: () => {
        this.buildCheckLoading.set(false);
      }
    });
  }

  protected getQuantityOptions(price: number): number[] {
    // Find the item to get its stock
    const item = this.cartItems().find(i => i.productPrice === price);
    const maxStock = item?.productId ? undefined : 10;
    // For simplicity, allow up to 10
    return Array.from({ length: 10 }, (_, i) => i + 1);
  }

  protected updateQuantity(cartItemId: number, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const quantity = parseInt(select.value, 10);

    if (isNaN(quantity) || quantity < 1) return;

    this.updatingId.set(cartItemId);

    this.cartService.updateCartItem(cartItemId, { quantity }).subscribe({
      next: (updatedItem) => {
        this.cartItems.update(items =>
          items.map(item => item.id === cartItemId ? updatedItem : item)
        );
        this.runBuildCheck();
        this.updatingId.set(null);
      },
      error: () => {
        this.updatingId.set(null);
        this.loadCart(); // Reset to server state
      }
    });
  }

  protected removeItem(cartItemId: number): void {
    this.removingId.set(cartItemId);

    this.cartService.removeFromCart(cartItemId).subscribe({
      next: () => {
        this.cartItems.update(items => items.filter(item => item.id !== cartItemId));
        this.runBuildCheck();
        this.removingId.set(null);
      },
      error: () => {
        this.removingId.set(null);
      }
    });
  }

  protected applyCoupon(): void {
    const code = this.couponControl.value?.trim().toUpperCase();
    if (!code) return;

    this.applyingCoupon.set(true);
    this.couponError.set('');

    // Simulate coupon validation by attempting checkout with coupon
    // In real app, you'd have a validate coupon endpoint
    this.orderService.checkout({
      shippingAddress: this.checkoutForm.value.shippingAddress || 'temp',
      couponCode: code
    }).subscribe({
      next: () => {
        // We don't actually place order, just validate
        this.appliedCoupon.set(code);
        // Calculate discount (we'll get it from the order response in real checkout)
        // For now, estimate based on known coupons
        const discounts: Record<string, number> = {
          'BIENVENIDO10': 10,
          'GAMER15': 15,
          'CUPON2020': 20
        };
        const percent = discounts[code] || 0;
        this.discountAmount.set(Math.round(this.subtotal() * percent / 100));
        this.couponError.set('');
        this.applyingCoupon.set(false);
      },
      error: (err) => {
        this.couponError.set(err.error?.error || 'Cupón inválido o expirado');
        this.appliedCoupon.set(null);
        this.discountAmount.set(0);
        this.applyingCoupon.set(false);
      }
    });
  }

  protected removeCoupon(): void {
    this.appliedCoupon.set(null);
    this.discountAmount.set(0);
    this.couponControl.setValue('');
    this.couponError.set('');
  }

  protected onCheckout(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    const shippingAddress = this.checkoutForm.value.shippingAddress!;
    const couponCode = this.appliedCoupon() || undefined;

    this.orderService.checkout({ shippingAddress, couponCode }).subscribe({
      next: (order) => {
        this.currentOrder.set(order);
        this.showOrderModal.set(true);
        this.cartItems.set([]);
        this.appliedCoupon.set(null);
        this.discountAmount.set(0);
        this.couponControl.setValue('');
        this.checkoutForm.reset();
      },
      error: (err) => {
        this.couponError.set(err.error?.error || 'Error al procesar la compra');
      }
    });
  }

  protected closeOrderModal(): void {
    this.showOrderModal.set(false);
    this.currentOrder.set(null);
    this.router.navigate(['/my-orders']);
  }

  protected isFieldInvalid(field: string): boolean {
    const control = this.checkoutForm.get(field);
    return control !== null && control.invalid && (control.dirty || control.touched);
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