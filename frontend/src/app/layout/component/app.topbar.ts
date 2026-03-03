import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { LayoutService } from '../service/layout.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule],
    template: `
        <div class="layout-topbar h-[5rem] fixed left-0 top-0 z-50 flex w-full items-center justify-between border-b border-surface bg-surface-0 px-8 transition-[left] duration-200 app-dark:bg-surface-950">
            <div class="layout-topbar-logo-container flex items-center gap-4">
                <button class="layout-menu-button layout-topbar-action p-link h-10 w-10 flex items-center justify-center rounded-full transition-colors hover:bg-surface-100 app-dark:hover:bg-surface-800" (click)="layoutService.onMenuToggle()">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="3" y1="12" x2="21" y2="12"></line>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <line x1="3" y1="18" x2="21" y2="18"></line>
                    </svg>
                </button>
                <a class="layout-topbar-logo flex items-center gap-2 no-underline" routerLink="/">
                    <svg width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17.5 0L35 17.5L17.5 35L0 17.5L17.5 0Z" fill="var(--p-primary-500)"/>
                    </svg>
                    <span class="text-xl font-bold text-surface-900 app-dark:text-surface-0">GESTÃO OS</span>
                </a>
            </div>

            <div class="layout-topbar-actions flex items-center gap-2">
                <button class="layout-topbar-action p-link h-10 w-10 flex items-center justify-center rounded-full transition-colors hover:bg-surface-100 app-dark:hover:bg-surface-800 text-surface-700 app-dark:text-surface-0" (click)="toggleDarkMode()" title="Alternar Tema">
                    <svg *ngIf="layoutService.isDarkTheme()" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="5"></circle>
                        <line x1="12" y1="1" x2="12" y2="3"></line>
                        <line x1="12" y1="21" x2="12" y2="23"></line>
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                        <line x1="1" y1="12" x2="3" y2="12"></line>
                        <line x1="21" y1="12" x2="23" y2="12"></line>
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                    </svg>
                    <svg *ngIf="!layoutService.isDarkTheme()" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                    </svg>
                </button>
                
                <div class="flex items-center gap-3 ml-2 pl-4 border-l border-surface-200 dark:border-surface-700">
                <div class="flex flex-col text-right hidden sm:flex">
                    <span class="font-bold text-sm text-surface-900 app-dark:text-surface-0">{{ authService.currentUser()?.name || 'Administrador' }}</span>
                    <span class="text-xs text-surface-500">{{ authService.currentUser()?.role === 'ADMIN' ? 'Administrador' : 'Usuário' }}</span>
                </div>
            </div>

            <button class="layout-topbar-action p-link h-10 w-10 flex items-center justify-center rounded-full transition-colors hover:bg-surface-100 app-dark:hover:bg-surface-800 text-red-500 hover:text-red-700" (click)="logout()" title="Sair do Sistema">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
            </button>
            </div>
        </div>
    `,
    styles: [`
        .layout-topbar-action {
            color: var(--text-color);
        }
    `]
})
export class AppTopbar {
    layoutService = inject(LayoutService);
    authService = inject(AuthService);

    toggleDarkMode() {
        this.layoutService.layoutConfig.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
    }

    logout() {
        this.authService.logout();
    }
}
