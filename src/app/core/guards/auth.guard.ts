import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService1 } from '../../services/authService1';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService1);
  const router = inject(Router);

  // 1. Verificar roles si están definidos en la ruta
  const requiredRoles = route.data?.['roles'] as string[];
  
  if (requiredRoles && requiredRoles.length > 0) {
    const userRole = authService.getUserRole();
    
    // Si no hay rol de usuario o no tiene los roles requeridos
    if (!userRole || !requiredRoles.includes(userRole)) {
      console.log(`Usuario con rol ${userRole} no tiene acceso. Roles requeridos: ${requiredRoles.join(', ')}`);
      router.navigate(['/']);
      return false;
    }
    
    console.log(`Acceso permitido para rol: ${userRole}`);
  }

  return true;
};