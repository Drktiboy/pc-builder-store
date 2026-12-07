export interface Coupon {
  id: number;
  code: string;
  discountPercent: number;
  maxUses: number;
  currentUses: number;
  expiresAt: string;
  isActive: boolean;
  isExpired: boolean;
  isMaxedOut: boolean;
  isValid: boolean;
}

export interface CreateCouponRequest {
  code: string;
  discountPercent: number;
  maxUses: number;
  expiresAt: string;
  isActive: boolean;
}

export type UpdateCouponRequest = CreateCouponRequest;