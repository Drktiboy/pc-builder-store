import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { CartItem, AddToCartRequest, UpdateCartItemRequest, BuildValidationResult } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly api = inject(ApiService);

  getCart(): Observable<CartItem[]> {
    return this.api.get<CartItem[]>('/cart');
  }

  addToCart(data: AddToCartRequest): Observable<CartItem> {
    return this.api.post<CartItem>('/cart', data);
  }

  updateCartItem(cartItemId: number, data: UpdateCartItemRequest): Observable<CartItem> {
    return this.api.put<CartItem>(`/cart/${cartItemId}`, data);
  }

  removeFromCart(cartItemId: number): Observable<void> {
    return this.api.delete<void>(`/cart/${cartItemId}`);
  }

  validateBuild(): Observable<BuildValidationResult> {
    return this.api.get<BuildValidationResult>('/cart/validate');
  }

  clearCart(): Observable<void> {
    return this.api.delete<void>('/cart');
  }
}