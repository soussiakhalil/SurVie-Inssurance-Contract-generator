import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { map, of } from 'rxjs';
import { AuthService } from './auth';

// Functional guard approach (Angular 15+)
export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // During server-side rendering, allow access to avoid prerendering issues
  if (!isPlatformBrowser(platformId)) {
    return of(true);
  }

  return authService.isAuthenticated$.pipe(
    map(isAuthenticated => {
      if (isAuthenticated) {
        // Check if user has permission for the requested route
        const currentUser = authService.getCurrentUser();
        const requestedPath = state.url;

        if (currentUser) {
          // Admin can access admin routes
          if (requestedPath.includes('/admin') && currentUser.role === 'admin') {
            return true;
          }

          // Broker can access broker routes
          if (requestedPath.includes('/broker') && currentUser.role === 'broker') {
            return true;
          }

          // Client can access client routes
          if (requestedPath.includes('/client') && currentUser.role === 'client') {
            return true;
          }

          // For other routes, allow access
          return true;
        }
      }

      // Not authenticated, redirect to login
      router.navigate(['/auth/login'], {
        queryParams: { returnUrl: state.url }
      });
      return false;
    })
  );
};



// Class-based guard for compatibility
@Injectable({
  providedIn: 'root'
})
export class AuthGuard {
  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ) {
    return authGuard(route, state);
  }
}
