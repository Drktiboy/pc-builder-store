export interface AdminMetrics {
  conversionRate: number;
  cartAbandonmentRate: number;
  averageDeliveryDays: number;
  recentAuditLogs: AuditLog[];
}

export interface AuditLog {
  id: number;
  userEmail?: string | null;
  action: string;
  entityName: string;
  details: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  requiresCompatibilityCheck: boolean;
}