import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, map, take } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    return this.authService.currentUser$.pipe(
      take(1),
      map(user => {
        console.log('🔒 AdminGuard - Checking access for user:', user);
        console.log('🔒 AdminGuard - User role:', user?.role);
        console.log('🔒 AdminGuard - User isActive:', user?.isActive);
        
        if (user && user.role === 'admin') {
          console.log('✅ AdminGuard - Access granted');
          return true;
        } else {
          console.log('❌ AdminGuard - Access denied');
          // Redirect to login if not authenticated or not admin
          if (!user) {
            console.log('❌ AdminGuard - No user, redirecting to login');
            this.router.navigate(['/auth/login'], {
              queryParams: { returnUrl: state.url }
            });
          } else {
            // User is authenticated but not admin
            console.log('❌ AdminGuard - User not admin, redirecting to home');
            this.router.navigate(['/']);
            alert('Accès refusé. Droits administrateur requis.');
          }
          return false;
        }
      })
    );
  }
}
