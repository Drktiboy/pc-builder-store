import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Product, ProductFilter, CreateProductRequest, UpdateProductRequest } from '../models/product.model';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly api = inject(ApiService);

  getProducts(filter?: ProductFilter): Observable<Product[]> {
    let params = new HttpParams();
    if (filter?.categorySlug) params = params.set('categorySlug', filter.categorySlug);
    if (filter?.search) params = params.set('search', filter.search);
    if (filter?.socketType) params = params.set('socketType', filter.socketType);
    if (filter?.ramType) params = params.set('ramType', filter.ramType);
    return this.api.get<Product[]>('/products', params);
  }

  getProduct(id: number): Observable<Product> {
    return this.api.get<Product>(`/products/${id}`);
  }

  createProduct(data: CreateProductRequest): Observable<Product> {
    return this.api.post<Product>('/products', data);
  }

  updateProduct(id: number, data: UpdateProductRequest): Observable<Product> {
    return this.api.put<Product>(`/products/${id}`, data);
  }

  deleteProduct(id: number): Observable<void> {
    return this.api.delete<void>(`/products/${id}`);
  }
}