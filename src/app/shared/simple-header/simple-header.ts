import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../auth/auth';
import { FirebaseUser } from '../../models/firebase-form.models';

@Component({
  selector: 'app-simple-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './simple-header.html',
  styleUrls: ['./simple-header.scss']
})
export class SimpleHeader implements OnInit, OnDestroy {
  isAuthenticated = false;
  currentUser: FirebaseUser | null = null;
  isMobileMenuOpen = false;
  private authSubscription: Subscription = new Subscription();

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Subscribe to authentication state changes
      this.authSubscription.add(
        this.authService.isAuthenticated$.subscribe(isAuth => {
          this.isAuthenticated = isAuth;
        })
      );

      this.authSubscription.add(
        this.authService.currentUser$.subscribe(user => {
          this.currentUser = user;
        })
      );
    }
  }

  ngOnDestroy(): void {
    this.authSubscription.unsubscribe();
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
    this.closeMobileMenu();
  }

  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
    this.closeMobileMenu();
  }

  navigateToHome(): void {
    this.router.navigate(['/']);
    this.closeMobileMenu();
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/']);
      this.closeMobileMenu();
    });
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }
}
