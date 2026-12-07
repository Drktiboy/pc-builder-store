export interface OrderDetail {
  id: number;
  productId: number;
  productName: string;
  productImageUrl: string;
  quantity: number;
  historicalPrice: number;
  subtotal: number;
}

export interface Shipment {
  id: number;
  carrierName: string;
  trackingNumber: string;
  currentStatus: string;
  updatedAt: string;
}

export interface Order {
  id: number;
  orderFolio: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  shippingAddress: string;
  createdAt: string;
  couponCode?: string | null;
  details: OrderDetail[];
  shipment?: Shipment | null;
}

export interface CheckoutRequest {
  shippingAddress: string;
  couponCode?: string;
}

export type ShipmentStatus = 'Pedido Confirmado' | 'Preparación' | 'Empaque' | 'Enviado' | 'Entregado';

export const SHIPMENT_STATUSES: ShipmentStatus[] = [
  'Pedido Confirmado',
  'Preparación',
  'Empaque',
  'Enviado',
  'Entregado'
];

export interface UpdateShipmentStatusRequest {
  currentStatus: ShipmentStatus;
}