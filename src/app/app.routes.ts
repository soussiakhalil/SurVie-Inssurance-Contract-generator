import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { Register } from './auth/register/register';
import { AuthGuard } from './auth/auth-guard';
import { AdminGuard } from './auth/admin-guard';
import { Home } from './home/home';
import { DynamicForm } from './dynamic-form/dynamic-form';
import { ContractPreview } from './contract-preview/contract-preview';

export const routes: Routes = [
    // Default route shows home page
    { path: '', component: Home, pathMatch: 'full' },

    // Home route
    { path: 'home', component: Home },

    // Dynamic form route (public)
    { path: 'apply', component: DynamicForm },

    // Contract preview route (public)
    { path: 'contract-preview', component: ContractPreview },

    // My contracts list (protected)
    {
        path: 'my-contracts',
        canActivate: [AuthGuard],
        loadComponent: () => import('./contracts/contracts-list.component').then(m => m.ContractsListComponent)
    },



    // Authentication routes (public)
    {
        path: 'auth',
        children: [
            { path: 'login', component: Login },
            { path: 'register', component: Register }
        ]
    },



    // Third-party management routes
    {
        path: 'third-party',
        canActivate: [AuthGuard],
        children: [
            {
                path: 'brokers',
                loadComponent: () => import('./components/broker-selection/broker-selection.component').then(m => m.BrokerSelectionComponent)
            },
            {
                path: 'services',
                loadComponent: () => import('./components/third-party-management/third-party-management.component').then(m => m.ThirdPartyManagementComponent)
            }
        ]
    },

    // Admin routes (require authentication and admin role)
    {
        path: 'admin',
        canActivate: [AdminGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./dashboards/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
            }
        ]
    },


    // {
    //     path: 'client',
    //     canActivate: [AuthGuard],
    //     children: [
    //         {
    //             path: 'dashboard',
    //             loadComponent: () => import('./dashboards/client-dashboard/client-dashboard').then(m => m.ClientDashboard)
    //         }
    //     ]
    // },

    // Wildcard route - must be last
    { path: '**', redirectTo: '/auth/login' }
];
