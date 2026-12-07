import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
      router.navigate(['/login']);
      return false;
    }

    const userRole = authService.user()?.role;
    if (userRole && allowedRoles.includes(userRole)) {
      return true;
    }

    router.navigate(['/catalog']);
    return false;
  };
};

export const adminGuard = roleGuard(['admin']);
export const logisticaGuard = roleGuard(['logistica', 'admin']);