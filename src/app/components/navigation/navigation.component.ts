import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../auth/auth';
import { FirebaseUser } from '../../models/firebase-form.models';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="main-navigation" [class.scrolled]="isScrolled">
      <div class="nav-container">
        <!-- Logo -->
        <div class="nav-logo" (click)="goHome()">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="16" fill="#e74c3c" />
            <path d="M8 16L14 10L20 16L14 22L8 16Z" fill="white" />
          </svg>
          <span class="logo-text">SureVie</span>
        </div>

        <!-- Navigation Links -->
        <div class="nav-links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Accueil</a>
          <a routerLink="/apply" routerLinkActive="active">Demander un Devis</a>
          
          <!-- Authenticated User Links -->
          <ng-container *ngIf="currentUser">
            <!-- Admin Links -->
            <a *ngIf="currentUser.role === 'admin'" 
               routerLink="/admin/dashboard" 
               routerLinkActive="active"
               class="admin-link">
               🔧 Admin Dashboard
            </a>
          </ng-container>
        </div>

        <!-- User Actions -->
        <div class="nav-actions">
          <ng-container *ngIf="!currentUser">
            <!-- Guest Actions -->
            <button class="nav-btn secondary" (click)="goToLogin()">Connexion</button>
            <button class="nav-btn primary" (click)="goToRegister()">S'inscrire</button>
            
            <!-- Temporary: Create test admin user for debugging -->
            <button class="nav-btn warning" (click)="createTestAdmin()" style="background: #f39c12; color: white;">
              🔧 Create Test Admin
            </button>
            
            <!-- Temporary: Check auth status for debugging -->
            <button class="nav-btn info" (click)="checkAuthStatus()" style="background: #3498db; color: white;">
              🔍 Check Auth Status
            </button>
          </ng-container>

          <ng-container *ngIf="currentUser">
            <!-- User Menu -->
            <div class="user-menu" [class.open]="isUserMenuOpen">
              <button class="user-menu-trigger" (click)="toggleUserMenu()">
                <div class="user-avatar">
                  <span>{{getUserInitials()}}</span>
                </div>
                <div class="user-info">
                  <span class="user-name">{{currentUser.displayName || currentUser.email}}</span>
                  <span class="user-role">{{getRoleLabel()}}</span>
                </div>
                <svg class="dropdown-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>

              <div class="user-menu-dropdown" *ngIf="isUserMenuOpen">
                <a *ngIf="currentUser.role === 'admin'" 
                   routerLink="/admin/dashboard" 
                   class="menu-item admin-item">
                  <span class="menu-icon">🔧</span>
                  Admin Dashboard
                </a>
                
                <div class="menu-divider"></div>
                
                <a routerLink="/third-party/brokers" class="menu-item">
                  <span class="menu-icon">🏢</span>
                  Courtiers
                </a>
                
                <a routerLink="/third-party/services" class="menu-item">
                  <span class="menu-icon">🔧</span>
                  Services Tiers
                </a>
                
                <div class="menu-divider"></div>
                
                <button class="menu-item logout" (click)="logout()">
                  <span class="menu-icon">🚪</span>
                  Déconnexion
                </button>
              </div>
            </div>
          </ng-container>
        </div>

        <!-- Mobile Menu Toggle -->
        <button class="mobile-menu-toggle" (click)="toggleMobileMenu()">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <!-- Mobile Menu -->
      <div class="mobile-menu" [class.open]="isMobileMenuOpen">
        <div class="mobile-menu-content">
          <a routerLink="/" (click)="closeMobileMenu()">Accueil</a>
          <a routerLink="/apply" (click)="closeMobileMenu()">Demander un Devis</a>
          
          <ng-container *ngIf="currentUser">
            <a *ngIf="currentUser.role === 'admin'" 
               routerLink="/admin/dashboard" 
               (click)="closeMobileMenu()"
               class="admin-link">
               🔧 Admin Dashboard
            </a>
            
            <div class="mobile-menu-divider"></div>
            
            <a routerLink="/third-party/brokers" (click)="closeMobileMenu()">Courtiers</a>
            <a routerLink="/third-party/services" (click)="closeMobileMenu()">Services Tiers</a>
            
            <div class="mobile-menu-divider"></div>
            
            <button class="mobile-logout-btn" (click)="logout()">Déconnexion</button>
          </ng-container>

          <ng-container *ngIf="!currentUser">
            <a routerLink="/auth/login" (click)="closeMobileMenu()">Connexion</a>
            <a routerLink="/auth/register" (click)="closeMobileMenu()">S'inscrire</a>
          </ng-container>
        </div>
      </div>
    </nav>
  `,
  styleUrl: './navigation.component.scss'
})
export class NavigationComponent implements OnInit {
  currentUser: FirebaseUser | null = null;
  isScrolled = false;
  isUserMenuOpen = false;
  isMobileMenuOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    // Subscribe to current user
    this.authService.currentUser$.subscribe(user => {
      console.log('🧭 Navigation - User state changed:', user);
      console.log('🧭 Navigation - User role:', user?.role);
      console.log('🧭 Navigation - User isAdmin:', this.authService.isAdmin());
      this.currentUser = user;
    });

    // Listen for scroll events
    window.addEventListener('scroll', () => {
      this.isScrolled = window.scrollY > 50;
    });

    // Close menus when clicking outside
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.user-menu')) {
        this.isUserMenuOpen = false;
      }
      if (!target.closest('.mobile-menu') && !target.closest('.mobile-menu-toggle')) {
        this.isMobileMenuOpen = false;
      }
    });
  }

  // Navigation methods
  goHome() {
    this.router.navigate(['/']);
  }

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }

  goToRegister() {
    this.router.navigate(['/auth/register']);
  }

  // User menu methods
  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  getUserInitials(): string {
    if (this.currentUser?.displayName) {
      return this.currentUser.displayName
        .split(' ')
        .map(name => name.charAt(0))
        .join('')
        .toUpperCase()
        .substring(0, 2);
    }
    return this.currentUser?.email?.charAt(0).toUpperCase() || 'U';
  }

  getRoleLabel(): string {
    switch (this.currentUser?.role) {
      case 'admin':
        return 'Administrateur';
      case 'broker':
        return 'Courtier';
      case 'user':
      case 'client':
      default:
        return 'Utilisateur';
    }
  }

  logout() {
    this.authService.logout();
    this.isUserMenuOpen = false;
    this.isMobileMenuOpen = false;
    this.router.navigate(['/']);
  }

  // Temporary method for testing - creates a test admin user
  createTestAdmin() {
    console.log('🔧 Creating test admin user...');
    console.log('📝 This will create a test admin user for debugging purposes');
    console.log('📝 After creation, you can access the admin dashboard at /admin/dashboard');
    
    this.authService.createTestAdminUser().then((adminUser) => {
      console.log('✅ Test admin user created successfully!', adminUser);
      alert('✅ Test admin user created successfully!\n\n' +
            'You can now:\n' +
            '1. Access the admin dashboard via the navigation menu\n' +
            '2. Or go directly to /admin/dashboard\n' +
            '3. The user has admin role and full access');
    }).catch(error => {
      console.error('❌ Error creating test admin user:', error);
      alert('❌ Error creating test admin user:\n' + error.message);
    });
  }

  // Temporary method for debugging - checks and displays current auth status
  checkAuthStatus() {
    console.log('🔍 Current Auth Status:');
    console.log('�� - Is Authenticated:', this.authService.isAuthenticated());
    console.log('🔍 - Current User:', this.currentUser);
    console.log('🔍 - User Role:', this.currentUser?.role);
    console.log('🔍 - Is Admin:', this.authService.isAdmin());
    alert('🔍 Current Auth Status:\n' +
          'Is Authenticated: ' + this.authService.isAuthenticated() + '\n' +
          'Current User: ' + JSON.stringify(this.currentUser) + '\n' +
          'User Role: ' + this.currentUser?.role + '\n' +
          'Is Admin: ' + this.authService.isAdmin());
  }
}
