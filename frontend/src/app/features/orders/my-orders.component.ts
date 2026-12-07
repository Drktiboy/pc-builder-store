import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { OrderService } from '../../core/services/order.service';
import { Order, ShipmentStatus, SHIPMENT_STATUSES } from '../../core/models/order.model';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="orders-page">
      <div class="orders-container">
        <header class="orders-header">
          <h1>Mis Pedidos</h1>
          <p class="orders-subtitle">Historial de tus compras y estado de envíos</p>
        </header>

        @if (isLoading()) {
          <div class="orders-loading">
            @for (i of [1,2,3]; track i) {
              <div class="order-card skeleton">
                <div class="skeleton-header">
                  <div class="skeleton-line"></div>
                  <div class="skeleton-line short"></div>
                </div>
                <div class="skeleton-body">
                  <div class="skeleton-line"></div>
                  <div class="skeleton-line"></div>
                  <div class="skeleton-line short"></div>
                </div>
              </div>
            }
          </div>
        } @else if (orders().length === 0) {
          <div class="empty-orders">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <path d="M21 12V7H5V7" />
              <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
              <path d="M7 12h10" />
            </svg>
            <h2>No tienes pedidos aún</h2>
            <p>Cuando realices tu primera compra, aparecerá aquí con su comprobante y rastreo</p>
            <a routerLink="/catalog" class="btn btn-primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 12V7H5V7" />
                <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                <path d="M7 12h10" />
              </svg>
              Explorar Catálogo
            </a>
          </div>
        } @else {
          <div class="orders-list" role="list">
            @for (order of orders(); track order.id) {
              <article class="order-card" role="listitem">
                <div class="order-header">
                  <div class="order-info">
                    <div class="order-folio">
                      <span class="folio-label">Folio</span>
                      <strong class="folio-value">{{ order.orderFolio }}</strong>
                    </div>
                    <div class="order-date">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="18" rx="2" rx="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span>{{ formatDate(order.createdAt) }}</span>
                    </div>
                  </div>

                  <div class="order-status">
                    <span class="status-badge" [class]="'status-' + getStatusClass(order.shipment?.currentStatus)">
                      {{ order.shipment?.currentStatus || 'Sin envío' }}
                    </span>
                    <span class="order-total">{{ formatCurrency(order.totalAmount) }} MXN</span>
                  </div>
                </div>

                <div class="order-items-preview">
                  @for (detail of order.details.slice(0, 3); track detail.id) {
                    <div class="item-preview">
                      <img [src]="detail.productImageUrl" [alt]="detail.productName" class="item-thumb" loading="lazy">
                      <div class="item-preview-info">
                        <span class="item-preview-name">{{ detail.productName }}</span>
                        <span class="item-preview-qty">x{{ detail.quantity }}</span>
                      </div>
                    </div>
                  }
                  @if (order.details.length > 3) {
                    <div class="item-preview more">
                      <span>+{{ order.details.length - 3 }} más</span>
                    </div>
                  }
                </div>

                @if (order.shipment) {
                  <div class="shipment-timeline" aria-label="Progreso del envío">
                    <div class="timeline-container">
                      @for (status of shipmentStatuses; track status; let i = $index) {
                        <div class="timeline-step" [class.active]="isStepActive(order.shipment!.currentStatus, status)" [class.completed]="isStepCompleted(order.shipment!.currentStatus, status)">
                          <div class="step-marker" [attr.data-status]="status">
                            <div class="step-circle"></div>
                            <div class="step-line" [hidden]="i === shipmentStatuses.length - 1"></div>
                          </div>
                          <div class="step-content">
                            <span class="step-name">{{ status }}</span>
                            @if (isStepActive(order.shipment!.currentStatus, status) || isStepCompleted(order.shipment!.currentStatus, status)) {
                              <span class="step-date">{{ getStepDate(order.shipment!, status) }}</span>
                            }
                          </div>
                        </div>
                      }
                    </div>

                    <div class="shipment-details">
                      <div class="detail-row">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M21 12V7H5V7" />
                          <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                          <path d="M7 12h10" />
                        </svg>
                        <span><strong>Paquetería:</strong> {{ order.shipment!.carrierName }}</span>
                      </div>
                      <div class="detail-row">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M21 12V7H5V7" />
                          <path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5" />
                          <path d="M7 12h10" />
                        </svg>
                        <span><strong>Guía:</strong> {{ order.shipment!.trackingNumber }}</span>
                      </div>
                      <div class="detail-row">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span><strong>Actualizado:</strong> {{ formatDate(order.shipment!.updatedAt) }}</span>
                      </div>
                    </div>
                  </div>
                }

                <div class="order-actions">
                  <button class="btn btn-secondary" (click)="openReceipt(order)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                    Ver Comprobante
                  </button>
                  @if (order.couponCode) {
                    <span class="coupon-badge">Cupón: {{ order.couponCode }}</span>
                  }
                </div>
              </article>
            }
          </div>
        }
      </div>

      @if (showReceiptModal() && selectedOrder()) {
        <div class="modal-overlay" (click)="closeReceipt()" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
          <div class="modal-container receipt-modal" (click)="$event.stopPropagation()">
            <header class="modal-header">
              <h2 id="receipt-title" class="modal-title">Comprobante Digital</h2>
              <button class="modal-close" (click)="closeReceipt()" aria-label="Cerrar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </header>
            <div class="modal-body">
              <div class="receipt">
                <div class="receipt-header">
                  <div class="receipt-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    <span>Comprobante Digital - PC Builder Store</span>
                  </div>
                  <div class="receipt-info-grid">
                    <div><strong>Folio:</strong> {{ selectedOrder()!.orderFolio }}</div>
                    <div><strong>Fecha:</strong> {{ formatDate(selectedOrder()!.createdAt) }}</div>
                    <div><strong>Estado:</strong> <span class="status-badge" [class]="'status-' + getStatusClass(selectedOrder()!.shipment?.currentStatus)">{{ selectedOrder()!.shipment?.currentStatus || 'Pendiente' }}</span></div>
                    <div class="full-width"><strong>Envío a:</strong> {{ selectedOrder()!.shippingAddress }}</div>
                  </div>
                </div>

                <table class="receipt-table" role="table">
                  <thead>
                    <tr>
                      <th scope="col">Producto</th>
                      <th scope="col">Cant.</th>
                      <th scope="col">Precio Unit. (Histórico)</th>
                      <th scope="col">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (detail of selectedOrder()!.details; track detail.id) {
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
                    <span>{{ formatCurrency(selectedOrder()!.subtotal) }} MXN</span>
                  </div>
                  @if (selectedOrder()!.discountAmount > 0) {
                    <div class="receipt-line discount">
                      <span>Descuento ({{ selectedOrder()!.couponCode }})</span>
                      <span>-{{ formatCurrency(selectedOrder()!.discountAmount) }} MXN</span>
                    </div>
                  }
                  <div class="receipt-line total">
                    <span>Total Pagado</span>
                    <span>{{ formatCurrency(selectedOrder()!.totalAmount) }} MXN</span>
                  </div>
                </div>

                @if (selectedOrder()!.shipment) {
                  <div class="receipt-shipment">
                    <h4>Información de Envío</h4>
                    <div class="shipment-grid">
                      <div><strong>Paquetería:</strong> {{ selectedOrder()!.shipment!.carrierName }}</div>
                      <div><strong>Número de Guía:</strong> {{ selectedOrder()!.shipment!.trackingNumber }}</div>
                      <div><strong>Estado Actual:</strong> <span class="status-badge" [class]="'status-' + getStatusClass(selectedOrder()!.shipment!.currentStatus)">{{ selectedOrder()!.shipment!.currentStatus }}</span></div>
                      <div><strong>Última Actualización:</strong> {{ formatDate(selectedOrder()!.shipment!.updatedAt) }}</div>
                    </div>

                    <div class="timeline-mini">
                      @for (status of shipmentStatuses; track status) {
                        <div class="mini-step" [class.active]="isStepActive(selectedOrder()!.shipment!.currentStatus, status)" [class.completed]="isStepCompleted(selectedOrder()!.shipment!.currentStatus, status)">
                          <div class="mini-circle"></div>
                          <span>{{ status }}</span>
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-primary btn-full" (click)="closeReceipt()">Cerrar</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .orders-page {
      min-height: calc(100vh - 64px);
      padding: 2rem 1.5rem;
      background: var(--bg-primary);
    }

    .orders-container {
      max-width: 900px;
      margin: 0 auto;
    }

    .orders-header {
      margin-bottom: 2rem;
    }

    .orders-header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
    }

    .orders-subtitle {
      color: var(--text-secondary);
      margin: 0;
    }

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .order-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      overflow: hidden;
      transition: all var(--transition-fast);
    }

    .order-card:hover {
      border-color: var(--accent-primary-alpha);
    }

    .order-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
      background: var(--bg-tertiary);
    }

    .order-info {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1.5rem;
    }

    .order-folio {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .folio-label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }

    .folio-value {
      font-size: 1rem;
      font-weight: 600;
      color: var(--accent-primary);
      font-family: 'SF Mono', monospace;
    }

    .order-date {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .order-date svg {
      width: 18px;
      height: 18px;
      color: var(--text-muted);
    }

    .order-status {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.375rem 0.875rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: capitalize;
    }

    .status-pedido-confirmado { background: var(--accent-primary-alpha); color: var(--accent-primary); }
    .status-preparación { background: var(--warning-alpha); color: var(--warning-color); }
    .status-empaque { background: var(--accent-secondary-alpha); color: var(--accent-secondary); }
    .status-enviado { background: var(--info-alpha); color: var(--info-color); }
    .status-entregado { background: var(--success-alpha); color: var(--success-color); }
    .status-sin-envío { background: var(--bg-tertiary); color: var(--text-muted); }

    .order-total {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }

    .order-items-preview {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
    }

    .item-preview {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem;
      background: var(--bg-primary);
      border-radius: var(--radius-md);
    }

    .item-thumb {
      width: 48px;
      height: 48px;
      object-fit: cover;
      border-radius: var(--radius-sm);
    }

    .item-preview-info {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .item-preview-name {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 150px;
    }

    .item-preview-qty {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .item-preview.more {
      padding: 0.5rem 0.75rem;
      background: var(--accent-primary-alpha);
      color: var(--accent-primary);
      border-radius: var(--radius-md);
      font-size: 0.8125rem;
      font-weight: 500;
    }

    .shipment-timeline {
      padding: 1.5rem;
    }

    .timeline-container {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .timeline-step {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      min-width: 120px;
      position: relative;
    }

    .step-marker {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      position: relative;
      z-index: 1;
    }

    .step-circle {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 3px solid var(--border-color);
      background: var(--bg-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);
    }

    .timeline-step.completed .step-circle {
      border-color: var(--success-color);
      background: var(--success-color);
    }

    .timeline-step.completed .step-circle::after {
      content: '';
      width: 10px;
      height: 10px;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3'%3E%3Cpolyline points='20 6 9 17 4 12'%3E%3C/svg%3E") center/contain no-repeat;
    }

    .timeline-step.active .step-circle {
      border-color: var(--accent-primary);
      background: var(--bg-primary);
      box-shadow: 0 0 0 4px var(--accent-primary-alpha);
    }

    .timeline-step.active .step-circle::after {
      content: '';
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--accent-primary);
    }

    .step-line {
      width: 3px;
      height: 100%;
      max-height: 60px;
      background: var(--border-color);
      flex-shrink: 0;
    }

    .timeline-step.completed .step-line {
      background: var(--success-color);
    }

    .step-content {
      text-align: center;
      margin-top: 0.5rem;
    }

    .step-name {
      display: block;
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text-secondary);
      white-space: nowrap;
    }

    .timeline-step.active .step-name,
    .timeline-step.completed .step-name {
      color: var(--text-primary);
      font-weight: 600;
    }

    .step-date {
      display: block;
      font-size: 0.6875rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }

    .shipment-details {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
    }

    .detail-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .detail-row svg {
      width: 18px;
      height: 18px;
      color: var(--accent-primary);
    }

    .detail-row strong {
      color: var(--text-primary);
    }

    .order-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1.5rem;
      border-top: 1px solid var(--border-color);
      background: var(--bg-tertiary);
    }

    .coupon-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.25rem 0.75rem;
      background: var(--accent-primary-alpha);
      color: var(--accent-primary);
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
    }

    .empty-orders {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      text-align: center;
      color: var(--text-secondary);
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
    }

    .empty-orders svg {
      width: 80px;
      height: 80px;
      color: var(--text-muted);
      margin-bottom: 1.5rem;
    }

    .empty-orders h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 0.5rem;
    }

    .empty-orders p {
      margin: 0 0 1.5rem;
      max-width: 400px;
    }

    .orders-loading {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .order-card.skeleton {
      padding: 1.5rem;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
    }

    .skeleton-header,
    .skeleton-body {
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
      backdrop-filter: blur(4px);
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

    .receipt-modal {
      max-width: 700px;
      max-height: 90vh;
    }

    .modal-container {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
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
      background: var(--bg-tertiary);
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

    .receipt {
      color: var(--text-secondary);
    }

    .receipt-header {
      margin-bottom: 1.5rem;
      padding-bottom: 1.5rem;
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
      margin-bottom: 1rem;
    }

    .receipt-badge svg {
      width: 18px;
      height: 18px;
    }

    .receipt-info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 0.75rem;
      font-size: 0.9375rem;
    }

    .receipt-info-grid .full-width {
      grid-column: 1 / -1;
    }

    .receipt-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;
      margin-bottom: 1.5rem;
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
      margin: 0 0 1rem;
    }

    .shipment-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 0.75rem;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }

    .timeline-mini {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .mini-step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.6875rem;
      color: var(--text-muted);
    }

    .mini-circle {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 2px solid var(--border-color);
      background: var(--bg-primary);
    }

    .mini-step.completed .mini-circle {
      border-color: var(--success-color);
      background: var(--success-color);
    }

    .mini-step.active .mini-circle {
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px var(--accent-primary-alpha);
    }

    @media (max-width: 768px) {
      .orders-page {
        padding: 1rem;
      }

      .order-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .order-status {
        width: 100%;
        justify-content: space-between;
      }

      .timeline-container {
        flex-direction: column;
        gap: 1.5rem;
      }

      .timeline-step {
        flex-direction: row;
        align-items: center;
        text-align: left;
        min-width: 0;
      }

      .step-marker {
        flex-direction: row;
        gap: 0.75rem;
      }

      .step-line {
        display: none;
      }

      .step-content {
        text-align: left;
        margin-top: 0;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyOrdersComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);

  protected readonly orders = signal<Order[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly showReceiptModal = signal(false);
  protected readonly selectedOrder = signal<Order | null>(null);
  protected readonly shipmentStatuses = SHIPMENT_STATUSES;

  ngOnInit(): void {
    this.loadOrders();
  }

  private loadOrders(): void {
    this.isLoading.set(true);
    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  protected openReceipt(order: Order): void {
    this.selectedOrder.set(order);
    this.showReceiptModal.set(true);
  }

  protected closeReceipt(): void {
    this.showReceiptModal.set(false);
    this.selectedOrder.set(null);
  }

  protected isStepActive(currentStatus: string, stepStatus: string): boolean {
    return currentStatus === stepStatus;
  }

  protected isStepCompleted(currentStatus: string, stepStatus: string): boolean {
    const currentIndex = this.shipmentStatuses.indexOf(currentStatus as ShipmentStatus);
    const stepIndex = this.shipmentStatuses.indexOf(stepStatus as ShipmentStatus);
    return currentIndex >= 0 && stepIndex >= 0 && stepIndex < currentIndex;
  }

  protected getStepDate(shipment: any, status: string): string {
    // In real app, you'd track each step's timestamp
    // For now, show the shipment updated date for completed/active steps
    if (this.isStepActive(shipment.currentStatus, status) || this.isStepCompleted(shipment.currentStatus, status)) {
      return this.formatDate(shipment.updatedAt);
    }
    return '';
  }

  protected getStatusClass(status?: string): string {
    if (!status) return 'sin-envío';
    return status.toLowerCase().replace(/\s+/g, '-').normalize('NFD').replace(/[̀-ͯ]/g, '');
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