export interface Product {
  id: number;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  sku: string;
  name: string;
  brand: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  socketType?: string | null;
  ramType?: string | null;
  wattageDraw: number;
  wattageProvided: number;
  isActive: boolean;
}

export interface ProductFilter {
  categorySlug?: string;
  search?: string;
  socketType?: string;
  ramType?: string;
}

export interface CreateProductRequest {
  categoryId: number;
  sku: string;
  name: string;
  brand: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  socketType?: string;
  ramType?: string;
  wattageDraw: number;
  wattageProvided: number;
  isActive: boolean;
}

export type UpdateProductRequest = CreateProductRequest;