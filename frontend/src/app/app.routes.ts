import { Routes } from '@angular/router';
import { AppLayout } from './layout/component/app.layout';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            {
                path: 'dashboard',
                loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'customers',
                loadComponent: () => import('./pages/customers/customer-list.component').then(m => m.CustomerListComponent)
            },
            {
                path: 'vehicles',
                loadComponent: () => import('./pages/vehicles/vehicle-list.component').then(m => m.VehicleListComponent)
            },
            {
                path: 'services',
                loadComponent: () => import('./pages/services/service-list.component').then(m => m.ServiceListComponent)
            },
            {
                path: 'parts',
                loadComponent: () => import('./pages/parts/part-list.component').then(m => m.PartListComponent)
            },
            {
                path: 'service-orders',
                loadComponent: () => import('./pages/service-orders/service-order-list.component').then(m => m.ServiceOrderListComponent)
            },
            {
                path: 'service-orders/new',
                loadComponent: () => import('./pages/service-orders/service-order-create.component').then(m => m.ServiceOrderCreateComponent)
            },
            {
                path: 'service-orders/:id',
                loadComponent: () => import('./pages/service-orders/service-order-details.component').then(m => m.ServiceOrderDetailsComponent)
            },
            {
                path: 'reports',
                loadComponent: () => import('./pages/reports/report-dashboard.component').then(m => m.ReportDashboardComponent)
            },
            {
                path: 'users',
                loadComponent: () => import('./pages/users/user-list.component').then(m => m.UserListComponent)
            }
        ]
    },
    {
        path: 'login',
        loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent)
    },
    { path: '**', redirectTo: 'dashboard' }
];
