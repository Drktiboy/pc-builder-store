import { Component, computed, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AdminService } from '../../core/services/admin.service';
import { ShipmentService } from '../../core/services/shipment.service';
import { Order, ShipmentStatus, SHIPMENT_STATUSES, UpdateShipmentStatusRequest } from '../../core/models/order.model';

@Component({
  selector: 'app-logistics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="logistics-page">
      <div class="logistics-container">
        <header class="logistics-header">
          <div class="header-content">
            <h1>Portal de Logística</h1>
            <p class="header-subtitle">Gestión de envíos y seguimiento de pedidos</p>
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

        @if (isLoading()) {
          <div class="table-skeleton">
            @for (i of [1,2,3,4,5]; track i) {
              <div class="skeleton-row"></div>
            }
          </div>
        } @else {
          <div class="filters-section">
            <div class="filter-group">
              <label for="status-filter" class="filter-label">Filtrar por Estado</label>
              <select id="status-filter" [(ngModel)]="statusFilter" (ngModelChange)="filterOrders()" class="filter-select">
                <option value="">Todos los estados</option>
                @for (status of SHIPMENT_STATUSES; track status) {
                  <option [value]="status">{{ status }}</option>
                }
              </select>
            </div>
            <div class="filter-group">
              <label for="search-filter" class="filter-label">Buscar</label>
              <input
                id="search-filter"
                type="search"
                [(ngModel)]="searchTerm"
                (ngModelChange)="filterOrders()"
                class="filter-input"
                placeholder="Folio, cliente, transportista..."
                aria-label="Buscar pedidos"
              >
            </div>
          </div>

          <div class="table-wrapper">
            <table class="logistics-table" role="grid">
              <thead>
                <tr>
                  <th scope="col">Folio</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Total</th>
                  <th scope="col">Transportista</th>
                  <th scope="col">Guía</th>
                  <th scope="col">Estado Actual</th>
                  <th scope="col">Última Actualización</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                @for (order of filteredOrders(); track order.id) {
                  <tr>
                    <td><code>{{ order.orderFolio }}</code></td>
                    <td>{{ getCustomerName(order) }}</td>
                    <td>{{ formatDate(order.createdAt) }}</td>
                    <td>{{ formatCurrency(order.totalAmount) }} MXN</td>
                    <td>{{ order.shipment?.carrierName || '—' }}</td>
                    <td><code>{{ order.shipment?.trackingNumber || '—' }}</code></td>
                    <td>
                      <span class="status-badge" [class]="'status-' + getStatusClass(order.shipment?.currentStatus || '')">
                        {{ order.shipment?.currentStatus || 'Sin envío' }}
                      </span>
                    </td>
                    <td>{{ getShipmentUpdatedAt(order) }}</td>
                    <td>
                      <div class="action-cell">
                        <select
                          [value]="order.shipment?.currentStatus || ''"
                          (change)="onStatusChange(order.id, $event)"
                          [disabled]="updatingStatusId() === order.id"
                          class="status-select"
                          [attr.aria-label]="'Cambiar estado de ' + order.orderFolio"
                        >
                          <option value="">— Seleccionar —</option>
                          @for (status of SHIPMENT_STATUSES; track status) {
                            <option [value]="status" [selected]="order.shipment?.currentStatus === status">
                              {{ status }}
                            </option>
                          }
                        </select>
                        @if (updatingStatusId() === order.id) {
                          <svg class="spinner-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10" stroke-opacity="0.25" />
                            <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
                          </svg>
                        }
                      </div>
                    </td>
                  </tr>
                }
                @if (filteredOrders().length === 0) {
                  <tr>
                    <td colspan="9" class="empty-row">No hay pedidos que coincidan con los filtros</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="pagination-info">
            <span>{{ filteredOrders().length }} de {{ allOrders().length }} pedidos</span>
          </div>
        }
      </div>

      <!-- Order Detail Modal -->
      @if (showOrderModal()) {
        <div class="modal-overlay" (click)="closeOrderModal()" role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
          <div class="modal-container order-detail-modal" (click)="$event.stopPropagation()">
            <header class="modal-header">
              <h2 id="order-modal-title" class="modal-title">Detalle del Pedido {{ selectedOrder()?.orderFolio }}</h2>
              <button class="modal-close" (click)="closeOrderModal()" aria-label="Cerrar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </header>
            <div class="modal-body">
              @if (selectedOrder(); as order) {
                <div class="order-detail">
                  <div class="detail-section">
                    <h3>Información del Pedido</h3>
                    <dl class="detail-grid">
                      <dt>Folio</dt>
                      <dd><code>{{ order.orderFolio }}</code></dd>
                      <dt>Fecha</dt>
                      <dd>{{ formatDate(order.createdAt) }}</dd>
                      <dt>Subtotal</dt>
                      <dd>{{ formatCurrency(order.subtotal) }} MXN</dd>
                      <dt>Descuento</dt>
                      <dd>{{ formatCurrency(order.discountAmount) }} MXN</dd>
                      <dt>Total</dt>
                      <dd class="total-amount">{{ formatCurrency(order.totalAmount) }} MXN</dd>
                      <dt>Cupón</dt>
                      <dd>{{ order.couponCode || 'Ninguno' }}</dd>
                    </dl>
                  </div>

                  <div class="detail-section">
                    <h3>Dirección de Envío</h3>
                    <p class="address-text">{{ order.shippingAddress }}</p>
                  </div>

                  <div class="detail-section">
                    <h3>Productos</h3>
                    <table class="detail-table">
                      <thead>
                        <tr>
                          <th>Producto</th>
                          <th>Cant.</th>
                          <th>Precio Unit.</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        @for (detail of order.details; track detail.id) {
                          <tr>
                            <td>
                              <div class="product-cell">
                                <img [src]="detail.productImageUrl" [alt]="" class="product-thumb" loading="lazy">
                                <span>{{ detail.productName }}</span>
                              </div>
                            </td>
                            <td>{{ detail.quantity }}</td>
                            <td>{{ formatCurrency(detail.historicalPrice) }} MXN</td>
                            <td>{{ formatCurrency(detail.subtotal) }} MXN</td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>

                  <div class="detail-section">
                    <h3>Seguimiento de Envío</h3>
                    @if (order.shipment) {
                      <div class="shipment-timeline">
                        @for (status of SHIPMENT_STATUSES; track status; let i = $index) {
                          <div class="timeline-step" [class.completed]="isStatusCompleted(order.shipment.currentStatus, status)" [class.current]="order.shipment.currentStatus === status">
                            <div class="timeline-marker">
                              <span class="step-number">{{ i + 1 }}</span>
                              @if (isStatusCompleted(order.shipment.currentStatus, status)) {
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="check-icon"><polyline points="20 6 9 17 4 12" /></svg>
                              }
                            </div>
                            <div class="timeline-content">
                              <span class="step-name">{{ status }}</span>
                              @if (order.shipment.currentStatus === status) {
                                <span class="step-time">Actual</span>
                              }
                            </div>
                          </div>
                        }
                      </div>

                      <div class="shipment-info">
                        <dl class="detail-grid">
                          <dt>Transportista</dt>
                          <dd>{{ order.shipment.carrierName }}</dd>
                          <dt>Número de Guía</dt>
                          <dd><code>{{ order.shipment.trackingNumber }}</code></dd>
                          <dt>Estado Actual</dt>
                          <dd><span class="status-badge" [class]="'status-' + getStatusClass(order.shipment.currentStatus)">{{ order.shipment.currentStatus }}</span></dd>
                          <dt>Última Actualización</dt>
                          <dd>{{ formatDate(order.shipment.updatedAt) }}</dd>
                        </dl>
                      </div>
                    } @else {
                      <p class="no-shipment">Este pedido no tiene envío asignado aún.</p>
                    }
                  </div>
                </div>
              }
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" (click)="closeOrderModal()">Cerrar</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .logistics-page {
      min-height: calc(100vh - 64px);
      padding: 2rem 1.5rem;
      background: var(--bg-body);
    }

    .logistics-container {
      max-width: 1600px;
      margin: 0 auto;
    }

    .logistics-header {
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

    .filters-section {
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

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      min-width: 200px;
    }

    .filter-label {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .filter-select,
    .filter-input {
      padding: 0.625rem 1rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.875rem;
      font-family: inherit;
    }

    .filter-select:focus,
    .filter-input:focus {
      outline: none;
      border-color: var(--accent-primary);
    }

    .table-wrapper {
      overflow-x: auto;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
      background: var(--bg-card);
    }

    .logistics-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.8125rem;
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .logistics-table th,
    .logistics-table td {
      padding: 0.875rem 1rem;
      text-align: left;
      border-bottom: 1px solid var(--border-color);
    }

    .logistics-table th {
      font-weight: 600;
      color: var(--text-primary);
      background: var(--bg-tertiary);
      white-space: nowrap;
    }

    .logistics-table td {
      color: var(--text-secondary);
    }

    .logistics-table tbody tr:hover {
      background: var(--bg-tertiary);
    }

    .logistics-table code {
      font-family: 'SF Mono', monospace;
      font-size: 0.75rem;
      background: var(--bg-tertiary);
      padding: 0.125rem 0.375rem;
      border-radius: var(--radius-sm);
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.625rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: capitalize;
      white-space: nowrap;
    }

    .status-pedido-confirmado { background: var(--info-alpha); color: var(--info-color); }
    .status-preparación { background: var(--warning-alpha); color: var(--warning-color); }
    .status-empaque { background: var(--accent-secondary-alpha); color: var(--accent-secondary); }
    .status-enviado { background: var(--accent-primary-alpha); color: var(--accent-primary); }
    .status-entregado { background: var(--success-alpha); color: var(--success-color); }
    .status-sin-envío { background: var(--bg-tertiary); color: var(--text-muted); }

    .action-cell {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .status-select {
      padding: 0.375rem 0.75rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.8125rem;
      font-family: inherit;
      min-width: 160px;
      cursor: pointer;
    }

    .status-select:focus {
      outline: none;
      border-color: var(--accent-primary);
    }

    .status-select:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .spinner-sm {
      width: 16px;
      height: 16px;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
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

    .pagination-info {
      display: flex;
      justify-content: flex-end;
      padding: 1rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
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

    .order-detail-modal {
      max-width: 800px;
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

    .order-detail {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .detail-section h3 {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--border-color);
    }

    .detail-grid {
      display: grid;
      grid-template-columns: 150px 1fr;
      gap: 0.75rem 1.5rem;
      margin: 0;
    }

    .detail-grid dt {
      font-size: 0.875rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .detail-grid dd {
      margin: 0;
      font-size: 0.875rem;
      color: var(--text-primary);
    }

    .detail-grid dd code {
      font-family: 'SF Mono', monospace;
      font-size: 0.8125rem;
      background: var(--bg-tertiary);
      padding: 0.125rem 0.375rem;
      border-radius: var(--radius-sm);
    }

    .total-amount {
      font-weight: 700;
      font-size: 1rem;
      color: var(--accent-primary);
    }

    .address-text {
      margin: 0;
      font-size: 0.875rem;
      color: var(--text-secondary);
      white-space: pre-wrap;
    }

    .detail-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
      font-family: var(--font-mono), var(--font-sans);
    }

    .detail-table th,
    .detail-table td {
      padding: 0.75rem;
      text-align: left;
      border-bottom: 1px solid var(--border-color);
    }

    .detail-table th {
      font-weight: 600;
      color: var(--text-primary);
      background: var(--bg-tertiary);
      white-space: nowrap;
    }

    .detail-table td {
      color: var(--text-secondary);
    }

    .detail-table tbody tr:hover {
      background: var(--bg-tertiary);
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

    .detail-table tbody tr:hover .product-thumb {
      transform: scale(1.1);
    }

    .shipment-timeline {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .timeline-step {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      position: relative;
    }

    .timeline-step::before {
      content: '';
      position: absolute;
      left: 11px;
      top: 32px;
      bottom: -24px;
      width: 2px;
      background: var(--border-color);
      z-index: 0;
    }

    .timeline-step:last-child::before {
      display: none;
    }

    .timeline-step.completed .timeline-marker {
      background: var(--success-color);
      border-color: var(--success-color);
    }

    .timeline-step.current .timeline-marker {
      background: var(--accent-primary);
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px var(--accent-primary-alpha);
    }

    .timeline-marker {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border: 2px solid var(--border-color);
      border-radius: 50%;
      background: var(--bg-card);
      flex-shrink: 0;
    }

    .step-number {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-muted);
    }

    .timeline-step.completed .step-number {
      display: none;
    }

    .check-icon {
      width: 16px;
      height: 16px;
      color: white;
    }

    .timeline-content {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .step-name {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-secondary);
    }

    .timeline-step.completed .step-name,
    .timeline-step.current .step-name {
      color: var(--text-primary);
    }

    .timeline-step.current .step-name {
      font-weight: 600;
    }

    .step-time {
      font-size: 0.75rem;
      color: var(--accent-primary);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .shipment-info {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);
    }

    .no-shipment {
      margin: 0;
      color: var(--text-muted);
      font-style: italic;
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

    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover:not(:disabled) {
      background: var(--bg-card);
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

    @media (max-width: 1024px) {
      .logistics-table th,
      .logistics-table td {
        padding: 0.75rem;
      }
    }

    @media (max-width: 768px) {
      .logistics-page {
        padding: 1rem;
      }

      .logistics-header {
        flex-direction: column;
        align-items: stretch;
      }

      .filters-section {
        flex-direction: column;
      }

      .filter-group {
        min-width: 0;
      }

      .modal-container {
        margin: 1rem;
        max-height: calc(100vh - 2rem);
      }

      .order-detail-modal {
        max-width: none;
      }

      .detail-grid {
        grid-template-columns: 1fr;
        gap: 0.5rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LogisticsComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly adminService = inject(AdminService);
  private readonly shipmentService = inject(ShipmentService);

  protected readonly allOrders = signal<Order[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly updatingStatusId = signal<number | null>(null);
  protected readonly showOrderModal = signal(false);
  protected readonly selectedOrder = signal<Order | null>(null);
  protected readonly statusFilter = signal('');
  protected readonly searchTerm = signal('');

  protected readonly SHIPMENT_STATUSES = SHIPMENT_STATUSES;

  protected readonly filteredOrders = computed(() => {
    let orders = this.allOrders();
    const status = this.statusFilter();
    const search = this.searchTerm().toLowerCase();

    if (status) {
      orders = orders.filter(o => o.shipment?.currentStatus === status);
    }

    if (search) {
      orders = orders.filter(o =>
        o.orderFolio.toLowerCase().includes(search) ||
        o.shippingAddress.toLowerCase().includes(search) ||
        o.shipment?.carrierName.toLowerCase().includes(search) ||
        o.shipment?.trackingNumber.toLowerCase().includes(search)
      );
    }

    return orders;
  });

  ngOnInit(): void {
    this.loadOrders();
  }

  private loadOrders(): void {
    this.isLoading.set(true);
    this.adminService.getAllOrders().subscribe({
      next: (orders) => {
        this.allOrders.set(orders);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  protected filterOrders(): void {
    // Filtering is handled by computed signal
  }

  protected onStatusChange(orderId: number, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const newStatus = select.value as ShipmentStatus;

    if (!newStatus) return;

    const order = this.allOrders().find(o => o.id === orderId);
    if (!order || !order.shipment) return;

    if (order.shipment.currentStatus === newStatus) return;

    this.updatingStatusId.set(orderId);

    this.shipmentService.updateShipmentStatus(order.shipment.id, { currentStatus: newStatus }).subscribe({
      next: (updatedShipment) => {
        // Update the order in the local state
        this.allOrders.update(orders =>
          orders.map(o =>
            o.id === orderId
              ? { ...o, shipment: updatedShipment }
              : o
          )
        );
        this.updatingStatusId.set(null);
      },
      error: () => {
        // Revert the select on error
        select.value = order.shipment?.currentStatus || '';
        this.updatingStatusId.set(null);
      }
    });
  }

  protected getCustomerName(order: Order): string {
    // Extract customer name from shipping address (first line)
    const lines = order.shippingAddress.split('\n');
    return lines[0] || 'Cliente';
  }

  protected isStatusCompleted(currentStatus: string, checkStatus: string): boolean {
    const currentIndex = SHIPMENT_STATUSES.indexOf(currentStatus as ShipmentStatus);
    const checkIndex = SHIPMENT_STATUSES.indexOf(checkStatus as ShipmentStatus);
    return currentIndex >= 0 && checkIndex >= 0 && checkIndex < currentIndex;
  }

  protected getStatusClass(status: string): string {
    return status.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');
  }

  protected getShipmentUpdatedAt(order: Order): string {
    if (!order.shipment?.updatedAt) return '—';
    return this.formatDate(order.shipment.updatedAt);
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

  protected openOrderModal(order: Order): void {
    this.selectedOrder.set(order);
    this.showOrderModal.set(true);
  }

  protected closeOrderModal(): void {
    this.showOrderModal.set(false);
    this.selectedOrder.set(null);
  }
}