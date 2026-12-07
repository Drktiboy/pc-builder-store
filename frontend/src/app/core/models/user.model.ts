export interface User {
  id: number;
  fullName: string;
  email: string;
  walletBalance: number;
  role: 'cliente' | 'admin' | 'logistica';
  createdAt: string;
}

export interface AuthResponse {
  token?: string;
  requires2FA: boolean;
  email?: string;
  devCodeHint?: string;
  role?: string;
  fullName?: string;
  walletBalance?: number;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Verify2faRequest {
  email: string;
  code: string;
}