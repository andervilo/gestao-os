import { Component, OnDestroy, Renderer2, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AppTopbar } from './app.topbar';
import { AppSidebar } from './app.sidebar';
import { AppFooter } from './app.footer';
import { LayoutService } from '../service/layout.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, RouterModule, AppTopbar, AppSidebar, AppFooter],
    template: `
        <div class="layout-wrapper" [ngClass]="containerClass">
            <app-topbar></app-topbar>
            <app-sidebar></app-sidebar>
            <div class="layout-main-container flex min-h-screen flex-col pt-[5rem] transition-[margin] duration-200" [ngClass]="mainContainerClass">
                <div class="layout-main flex-1 p-8">
                    <router-outlet></router-outlet>
                </div>
                <app-footer></app-footer>
            </div>
            <div class="layout-mask fixed left-0 top-0 z-40 hidden h-screen w-screen bg-[rgba(0,0,0,0.4)]" [ngClass]="{'!block': layoutService.layoutState().mobileMenuActive}" (click)="hideMenu()"></div>
        </div>
    `,
    styles: [`
        .layout-wrapper.layout-static-inactive .layout-sidebar {
            left: -18rem;
        }
        .layout-wrapper.layout-static-inactive .layout-main-container {
            margin-left: 0;
        }
    `]
})
export class AppLayout implements OnDestroy {
    layoutService = inject(LayoutService);
    renderer = inject(Renderer2);
    router = inject(Router);

    overlayMenuEndSubscription: Subscription;
    menuOutsideClickListener: any;

    @ViewChild(AppSidebar) appSidebar!: AppSidebar;
    @ViewChild(AppTopbar) appTopbar!: AppTopbar;

    constructor() {
        this.overlayMenuEndSubscription = this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
            this.hideMenu();
        });
    }

    hideMenu() {
        this.layoutService.layoutState.update((prev) => ({ ...prev, overlayMenuActive: false, mobileMenuActive: false, menuHoverActive: false }));
        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
            this.menuOutsideClickListener = null;
        }
    }

    get containerClass() {
        const state = this.layoutService.layoutState();
        return {
            'layout-static': this.layoutService.layoutConfig().menuMode === 'static',
            'layout-static-inactive': state.staticMenuDesktopInactive && this.layoutService.layoutConfig().menuMode === 'static',
            'layout-overlay-active': state.overlayMenuActive,
            'layout-mobile-active': state.mobileMenuActive,
            'app-dark': this.layoutService.isDarkTheme()
        };
    }

    get mainContainerClass() {
        return {
            'ml-0': this.layoutService.layoutState().staticMenuDesktopInactive,
            'ml-[18rem]': !this.layoutService.layoutState().staticMenuDesktopInactive && this.layoutService.isDesktop()
        };
    }

    ngOnDestroy() {
        if (this.overlayMenuEndSubscription) {
            this.overlayMenuEndSubscription.unsubscribe();
        }
    }
}
