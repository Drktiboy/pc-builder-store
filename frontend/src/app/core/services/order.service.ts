import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Order, CheckoutRequest } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly api = inject(ApiService);

  checkout(data: CheckoutRequest): Observable<Order> {
    return this.api.post<Order>('/orders/checkout', data);
  }

  getMyOrders(): Observable<Order[]> {
    return this.api.get<Order[]>('/orders/my-orders');
  }
}