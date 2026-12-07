import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Shipment, UpdateShipmentStatusRequest } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class ShipmentService {
  private readonly api = inject(ApiService);

  getAllShipments(): Observable<Shipment[]> {
    return this.api.get<Shipment[]>('/shipments');
  }

  updateShipmentStatus(id: number, data: UpdateShipmentStatusRequest): Observable<Shipment> {
    return this.api.patch<Shipment>(`/shipments/${id}/status`, data);
  }
}