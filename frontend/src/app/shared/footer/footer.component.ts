import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <footer class="footer" role="contentinfo">
      <div class="footer-container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a routerLink="/catalog" class="footer-logo" aria-label="PC Builder Store - Inicio">
              <svg class="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M6 17h12" />
                <circle cx="8" cy="21" r="2" />
                <circle cx="16" cy="21" r="2" />
              </svg>
              <span>PC Builder Store</span>
            </a>
            <p class="footer-tagline">Tu tienda especializada en hardware para PC gaming y workstation. Componentes seleccionados, compatibilidad garantizada.</p>
            <div class="social-links" role="list" aria-label="Redes sociales">
              <a href="#" class="social-link" aria-label="Twitter" role="listitem">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
              </a>
              <a href="#" class="social-link" aria-label="Discord" role="listitem">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.38-.444.864-.608 1.25a18.27 18.27 0 0 0-5.471 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.675 4.37a.066.066 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.083.083 0 0 0 .031.057 19.9 19.9 0 0 0 5.992 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-.541.076.076 0 0 0 .041-.106 13.107 13.107 0 0 0-.844-1.82.077.077 0 0 1-.007-.128 10.08 10.08 0 0 1 .853-1.177.077.077 0 0 1 .128-.007c3.655 1.48 7.544 1.957 11.253 1.328a.061.061 0 0 0 .032-.026c.5-5.177 1.2-9.354-1.348-13.714a.068.068 0 0 0-.031-.058zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.419-2.157 2.419z"/></svg>
              </a>
              <a href="#" class="social-link" aria-label="YouTube" role="listitem">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.166 3.166 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.173 3.173 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.166 3.166 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.173 3.173 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
              <a href="#" class="social-link" aria-label="GitHub" role="listitem">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
              </a>
            </div>
          </div>

          <nav class="footer-nav" aria-label="Enlaces rápidos">
            <h3 class="footer-heading">Enlaces Rápidos</h3>
            <ul class="footer-links" role="list">
              <li><a routerLink="/catalog" routerLinkActive="active" class="footer-link">Catálogo</a></li>
              <li><a routerLink="/cart" routerLinkActive="active" class="footer-link">Carrito</a></li>
              <li><a routerLink="/my-orders" routerLinkActive="active" class="footer-link">Mis Pedidos</a></li>
              <li><a routerLink="/login" routerLinkActive="active" class="footer-link">Iniciar Sesión</a></li>
              <li><a routerLink="/register" routerLinkActive="active" class="footer-link">Registrarse</a></li>
            </ul>
          </nav>

          <nav class="footer-nav" aria-label="Categorías">
            <h3 class="footer-heading">Categorías</h3>
            <ul class="footer-links" role="list">
              <li><a routerLink="/catalog" [queryParams]="{category: 'procesadores'}" class="footer-link">Procesadores</a></li>
              <li><a routerLink="/catalog" [queryParams]="{category: 'tarjetas-madre'}" class="footer-link">Tarjetas Madre</a></li>
              <li><a routerLink="/catalog" [queryParams]="{category: 'memoria-ram'}" class="footer-link">Memoria RAM</a></li>
              <li><a routerLink="/catalog" [queryParams]="{category: 'tarjetas-graficas'}" class="footer-link">Tarjetas Gráficas</a></li>
              <li><a routerLink="/catalog" [queryParams]="{category: 'fuentes-de-poder'}" class="footer-link">Fuentes de Poder</a></li>
              <li><a routerLink="/catalog" [queryParams]="{category: 'perifericos'}" class="footer-link">Periféricos</a></li>
            </ul>
          </nav>

          <nav class="footer-nav" aria-label="Información Legal">
            <h3 class="footer-heading">Información Legal</h3>
            <ul class="footer-links" role="list">
              <li><button class="footer-link-btn" (click)="openModal('privacy')">Aviso de Privacidad</button></li>
              <li><button class="footer-link-btn" (click)="openModal('warranty')">Garantías</button></li>
              <li><button class="footer-link-btn" (click)="openModal('returns')">Políticas de Devolución</button></li>
              <li><button class="footer-link-btn" (click)="openModal('terms')">Términos y Condiciones</button></li>
            </ul>
          </nav>
        </div>

        <div class="footer-bottom">
          <p class="copyright">© {{ currentYear }} PC Builder Store. Todos los derechos reservados.</p>
          <p class="made-with">Hecho con ❤️ para gamers y entusiastas del hardware</p>
        </div>
      </div>

      @if (activeModal()) {
        <div class="modal-overlay" (click)="closeModal()" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-container" (click)="$event.stopPropagation()">
            <header class="modal-header">
              <h2 id="modal-title" class="modal-title">{{ getModalTitle() }}</h2>
              <button class="modal-close" (click)="closeModal()" aria-label="Cerrar modal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </header>
            <div class="modal-body">
              <div class="modal-content" [innerHTML]="getModalContent()"></div>
            </div>
          </div>
        </div>
      }
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--bg-primary);
      border-top: 1px solid var(--border-color);
      margin-top: auto;
    }

    .footer-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 3rem 1.5rem 2rem;
    }

    .footer-grid {
      display: grid;
      grid-template-columns: 2fr repeat(3, 1fr);
      gap: 2.5rem;
      margin-bottom: 2.5rem;
    }

    .footer-brand {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .footer-logo {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      color: var(--text-primary);
    }

    .footer-logo .logo-icon {
      width: 32px;
      height: 32px;
      color: var(--accent-primary);
    }

    .footer-logo span {
      font-size: 1.25rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .footer-tagline {
      color: var(--text-secondary);
      font-size: 0.9375rem;
      line-height: 1.6;
      max-width: 300px;
    }

    .social-links {
      display: flex;
      gap: 1rem;
      margin-top: 0.5rem;
    }

    .social-link {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      background: var(--bg-tertiary);
      color: var(--text-secondary);
      transition: all var(--transition-fast);
    }

    .social-link:hover {
      background: var(--accent-primary);
      color: white;
      transform: translateY(-2px);
    }

    .social-link svg {
      width: 20px;
      height: 20px;
    }

    .footer-nav {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .footer-heading {
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }

    .footer-links {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }

    .footer-link {
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.9375rem;
      transition: color var(--transition-fast);
    }

    .footer-link:hover,
    .footer-link.active {
      color: var(--accent-primary);
    }

    .footer-link-btn {
      background: none;
      border: none;
      padding: 0;
      color: var(--text-secondary);
      font-size: 0.9375rem;
      font-family: inherit;
      cursor: pointer;
      text-align: left;
      transition: color var(--transition-fast);
    }

    .footer-link-btn:hover {
      color: var(--accent-primary);
    }

    .footer-bottom {
      padding-top: 1.5rem;
      border-top: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      text-align: center;
    }

    .copyright {
      color: var(--text-muted);
      font-size: 0.875rem;
    }

    .made-with {
      color: var(--text-muted);
      font-size: 0.8125rem;
    }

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

    .modal-container {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      max-width: 700px;
      max-height: 85vh;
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

    .modal-content {
      color: var(--text-secondary);
      line-height: 1.7;
      font-size: 0.9375rem;
    }

    .modal-content h3 {
      color: var(--text-primary);
      font-size: 1.125rem;
      font-weight: 600;
      margin: 1.5rem 0 0.75rem;
    }

    .modal-content h3:first-child {
      margin-top: 0;
    }

    .modal-content p {
      margin: 0 0 1rem;
    }

    .modal-content ul {
      margin: 0 0 1rem 1.25rem;
    }

    .modal-content li {
      margin: 0.5rem 0;
    }

    .modal-content strong {
      color: var(--text-primary);
    }

    @media (max-width: 768px) {
      .footer-grid {
        grid-template-columns: 1fr 1fr;
        gap: 1.5rem;
      }

      .footer-brand {
        grid-column: 1 / -1;
      }
    }

    @media (max-width: 480px) {
      .footer-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FooterComponent {
  protected readonly currentYear = new Date().getFullYear();
  protected readonly activeModal = signal<'privacy' | 'warranty' | 'returns' | 'terms' | null>(null);

  protected openModal(type: 'privacy' | 'warranty' | 'returns' | 'terms'): void {
    this.activeModal.set(type);
    document.body.style.overflow = 'hidden';
  }

  protected closeModal(): void {
    this.activeModal.set(null);
    document.body.style.overflow = '';
  }

  protected getModalTitle(): string {
    const titles = {
      privacy: 'Aviso de Privacidad',
      warranty: 'Garantías',
      returns: 'Políticas de Devolución',
      terms: 'Términos y Condiciones'
    };
    return titles[this.activeModal() ?? 'privacy'];
  }

  protected getModalContent(): string {
    const content: Record<string, string> = {
      privacy: `
        <h3>1. Responsable del Tratamiento de Datos</h3>
        <p>PC Builder Store, con domicilio en México, es responsable del tratamiento de sus datos personales.</p>

        <h3>2. Datos Recopilados</h3>
        <ul>
          <li>Datos de identificación: nombre, email</li>
          <li>Datos de contacto: dirección de envío</li>
          <li>Datos de transacciones: historial de compras, métodos de pago</li>
          <li>Datos técnicos: dirección IP, tipo de navegador, páginas visitadas</li>
        </ul>

        <h3>3. Finalidades</h3>
        <ul>
          <li>Procesar y entregar pedidos</li>
          <li>Gestionar cuenta de usuario y billetera</li>
          <li>Enviar comunicaciones sobre pedidos</li>
          <li>Mejorar experiencia de usuario</li>
          <li>Cumplir obligaciones legales</li>
        </ul>

        <h3>4. Derechos ARCO</h3>
        <p>Puede ejercer sus derechos de Acceso, Rectificación, Cancelación y Oposición contactándonos en privacidad@pcbuilder.mx</p>

        <h3>5. Seguridad</h3>
        <p>Implementamos medidas técnicas y organizativas para proteger sus datos contra acceso no autorizado, pérdida o alteración.</p>

        <h3>6. Transferencias</h3>
        <p>Sus datos pueden compartirse con proveedores de logística (Estafeta Express) y pasarelas de pago únicamente para cumplir con su pedido.</p>

        <h3>7. Cambios al Aviso</h3>
        <p>Nos reservamos el derecho de modificar este aviso. La versión actualizada se publicará en este sitio con la fecha de última actualización.</p>
      `,
      warranty: `
        <h3>Cobertura de Garantía</h3>
        <p>Todos los productos vendidos en PC Builder Store cuentan con garantía del fabricante según las siguientes políticas:</p>

        <h3>1. Garantía del Fabricante</h3>
        <ul>
          <li><strong>Procesadores (CPU):</strong> 3 años (AMD/Intel)</li>
          <li><strong>Tarjetas Madre:</strong> 3 años</li>
          <li><strong>Memoria RAM:</strong> Garantía de por vida (limitada)</li>
          <li><strong>Tarjetas Gráficas:</strong> 3 años (NVIDIA/AMD)</li>
          <li><strong>Fuentes de Poder:</strong> 5-10 años según modelo</li>
          <li><strong>Periféricos:</strong> 1-2 años</li>
        </ul>

        <h3>2. Proceso de Reclamo</h3>
        <ol>
          <li>Contacte a soporte en garantias@pcbuilder.mx con su número de pedido</li>
          <li>Describa el problema y adjunte fotos/video si aplica</li>
          <li>Nuestro equipo validará y coordinará con el fabricante</li>
          <li>Si procede, se genera RMA (Return Merchandise Authorization)</li>
          <li>Envío del producto a centro de servicio autorizado</li>
          <li>Reparación, reemplazo o nota de crédito según diagnóstico</li>
        </ol>

        <h3>3. Exclusiones</h3>
        <ul>
          <li>Daños por uso indebido, sobrevoltaje, humedad o golpes</li>
          <li>Modificaciones no autorizadas (overclocking extremo, delidding, etc.)</li>
          <li>Pérdida de accesorios, empaques originales o número de serie</li>
          <li>Productos adquiridos en liquidación/outlet (garantía reducida)</li>
        </ul>

        <h3>4. Tiempos Estimados</h3>
        <p>Proceso RMA: 10-20 días hábiles una vez recibido en centro de servicio.</p>
      `,
      returns: `
        <h3>Política de Devoluciones y Reembolsos</h3>

        <h3>1. Derecho de Desistimiento (14 días naturales)</h3>
        <p>Conforme a la legislación mexicana, dispone de 14 días naturales desde la recepción del producto para devolverlo sin justificación.</p>

        <h3>2. Condiciones para Devolución</h3>
        <ul>
          <li>Producto en estado original, sin usar, con sellos intactos</li>
          <li>Empaque original completo con accesorios, manuales y cables</li>
          <li>Etiquetas y números de serie legibles</li>
          <li>Comprobante de compra (folio de pedido)</li>
        </ul>

        <h3>3. Productos No Retornables</h3>
        <ul>
          <li>Software, licencias digitales y códigos de activación</li>
          <li>Componentes sellados abiertos (thermal paste, cables, etc.)</li>
          <li>Productos personalizados o bajo pedido especial</li>
          <li>Periféricos con signos de uso (teclados, mouse, auriculares)</li>
        </ul>

        <h3>4. Proceso de Devolución</h3>
        <ol>
          <li>Solicite RMA en devoluciones@pcbuilder.mx con folio y motivo</li>
          <li>Recibirá etiqueta de envío prepagada (Estafeta Express)</li>
          <li>Empaque el producto en su caja original con protección</li>
          <li>Entregue en sucursal Estafeta o programe recolección</li>
          <li>Al recibir e inspeccionar, procesamos reembolso en 5-10 días hábiles</li>
        </ol>

        <h3>5. Reembolsos</h3>
        <ul>
          <li>Mismo método de pago original (billetera PC Builder o transferencia)</li>
          <li>Gastos de envío originales no reembolsables salvo error nuestro</li>
          <li>Productos defectuosos: reembolso completo + envío</li>
        </ul>

        <h3>6. Cambios</h3>
        <p>Para cambios por otro producto, gestione devolución y realice nueva compra. Diferencia de precio se paga o reembolsa según corresponda.</p>
      `,
      terms: `
        <h3>Términos y Condiciones de Uso</h3>

        <h3>1. Aceptación</h3>
        <p>Al usar PC Builder Store, acepta estos términos. Si no está de acuerdo, no use el servicio.</p>

        <h3>2. Cuenta de Usuario</h3>
        <ul>
          <li>Debe ser mayor de 18 años o tener consentimiento de tutor</li>
          <li>Información veraz y actualizada</li>
          <li>Responsable de credenciales y actividad en su cuenta</li>
          <li>Una cuenta por persona</li>
        </ul>

        <h3>3. Billetera Virtual</h3>
        <ul>
          <li>Saldo no canjeable por efectivo</li>
          <li>No genera intereses</li>
          <li>Transferible solo entre cuentas propias verificadas</li>
          <li>Expira tras 24 meses de inactividad</li>
        </ul>

        <h3>4. Pedidos y Precios</h3>
        <ul>
          <li>Precios en MXN, IVA incluido</li>
          <li>Precios sujetos a cambio sin previo aviso</li>
          <li>Errores tipográficos: nos reservamos cancelar y reembolsar</li>
          <li>Stock en tiempo real, puede variar</li>
        </ul>

        <h3>5. Compatibilidad (Build Check)</h3>
        <p>Nuestra herramienta verifica compatibilidad básica (socket, RAM, watts). No garantiza compatibilidad total (BIOS, clearance, etc.). Responsabilidad final del usuario.</p>

        <h3>6. Envíos</h3>
        <ul>
          <li>Paquetería: Estafeta Express</li>
          <li>Tiempos: 2-5 días hábiles (nacional)</li>
          <li>Rastreo disponible en Mis Pedidos</li>
          <li>Dirección exacta y completa es responsabilidad del cliente</li>
        </ul>

        <h3>7. Propiedad Intelectual</h3>
        <p>Contenido, diseños, logos y marcas son propiedad de PC Builder Store o sus licenciantes.</p>

        <h3>8. Limitación de Responsabilidad</h3>
        <p>No nos hacemos responsables por daños indirectos, pérdida de datos, lucro cesante o incompatibilidades no detectadas por Build Check.</p>

        <h3>9. Ley Aplicable y Jurisdicción</h3>
        <p>Leyes de México. Juzgados de la CDMX.</p>

        <h3>10. Contacto</h3>
        <p>legal@pcbuilder.mx | +52 55 1234 5678</p>
      `
    };
    return content[this.activeModal() ?? 'privacy'];
  }
}

// Need to import ChangeDetectionStrategy
import { ChangeDetectionStrategy } from '@angular/core';