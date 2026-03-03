import { Component, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppMenu } from './app.menu';
import { LayoutService } from '../service/layout.service';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule, AppMenu],
    template: `
        <div class="layout-sidebar overflow-y-auto fixed left-0 top-[5rem] z-40 h-[calc(100vh-5rem)] w-[18rem] border-r border-surface bg-surface-0 p-4 transform transition-transform duration-200 app-dark:bg-surface-950" [ngClass]="getSidebarClass()">
            <app-menu></app-menu>
        </div>
    `
})
export class AppSidebar {
    layoutService = inject(LayoutService);
    constructor(public el: ElementRef) { }

    getSidebarClass() {
        if (this.layoutService.isDesktop()) {
            return this.layoutService.layoutState().staticMenuDesktopInactive ? '-translate-x-full' : 'translate-x-0';
        } else {
            return this.layoutService.layoutState().mobileMenuActive ? 'translate-x-0' : '-translate-x-full';
        }
    }
}
