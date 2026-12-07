export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productImageUrl: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
  socketType?: string | null;
  ramType?: string | null;
  wattageDraw: number;
  wattageProvided: number;
}

export interface AddToCartRequest {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface BuildValidationResult {
  isCompatible: boolean;
  totalEstimatedWatts: number;
  recommendedPsuWatts: number;
  errors: string[];
}