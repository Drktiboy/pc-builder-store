import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { AdminMetrics } from '../models/admin.model';
import { Coupon, CreateCouponRequest, UpdateCouponRequest } from '../models/coupon.model';
import { Product, CreateProductRequest, UpdateProductRequest } from '../models/product.model';
import { Order } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(ApiService);

  getMetrics(): Observable<AdminMetrics> {
    return this.api.get<AdminMetrics>('/admin/metrics');
  }

  getAllProducts(): Observable<Product[]> {
    return this.api.get<Product[]>('/admin/products');
  }

  createProduct(data: CreateProductRequest): Observable<Product> {
    return this.api.post<Product>('/admin/products', data);
  }

  updateProduct(id: number, data: UpdateProductRequest): Observable<Product> {
    return this.api.put<Product>(`/admin/products/${id}`, data);
  }

  deleteProduct(id: number): Observable<void> {
    return this.api.delete<void>(`/admin/products/${id}`);
  }

  getCoupons(): Observable<Coupon[]> {
    return this.api.get<Coupon[]>('/admin/coupons');
  }

  createCoupon(data: CreateCouponRequest): Observable<Coupon> {
    return this.api.post<Coupon>('/admin/coupons', data);
  }

  updateCoupon(id: number, data: UpdateCouponRequest): Observable<Coupon> {
    return this.api.put<Coupon>(`/admin/coupons/${id}`, data);
  }

  deleteCoupon(id: number): Observable<void> {
    return this.api.delete<void>(`/admin/coupons/${id}`);
  }

  getAllOrders(): Observable<Order[]> {
    return this.api.get<Order[]>('/admin/orders');
  }
}