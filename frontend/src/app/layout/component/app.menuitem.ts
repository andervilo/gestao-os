import { Component, Input, HostBinding, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { LayoutService } from '../service/layout.service';

@Component({
    selector: '[app-menuitem]',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
        <ng-container>
            <a *ngIf="(!item.routerLink || item.items) && item.visible !== false" [attr.href]="item.url" (click)="itemClick($event)" [ngClass]="item.class" [attr.target]="item.target" tabindex="0"
                class="flex cursor-pointer select-none items-center rounded-lg p-3 transition-colors hover:bg-surface-100 no-underline app-dark:hover:bg-surface-800"
                [ngClass]="root ? 'mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-surface-500 app-dark:text-surface-400 justify-between' : 'gap-2 text-surface-700 app-dark:text-surface-300'">
                <div class="flex items-center gap-2">
                    <i [ngClass]="item.icon" class="layout-menuitem-icon text-lg" *ngIf="item.icon && !root"></i>
                    <span class="layout-menuitem-text font-medium">{{ item.label }}</span>
                </div>
                <i class="pi pi-fw ml-auto" [ngClass]="submenuVisible() ? 'pi-angle-down' : 'pi-angle-right'" *ngIf="item.items"></i>
            </a>
            <a *ngIf="item.routerLink && !item.items && item.visible !== false" (click)="itemClick($event)" [routerLink]="item.routerLink" routerLinkActive="active-route"
                [routerLinkActiveOptions]="item.routerLinkActiveOptions || { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' }" [ngClass]="item.class" [attr.target]="item.target" tabindex="0"
                class="flex cursor-pointer select-none items-center gap-2 rounded-lg p-3 text-surface-700 transition-colors hover:bg-surface-100 no-underline app-dark:text-surface-300 app-dark:hover:bg-surface-800 [&.active-route]:bg-primary-50 [&.active-route]:text-primary-600 dark:[&.active-route]:bg-primary-500/10 dark:[&.active-route]:text-primary-400">
                <i [ngClass]="item.icon" class="layout-menuitem-icon text-lg"></i>
                <span class="layout-menuitem-text font-medium">{{ item.label }}</span>
                <i class="pi pi-fw pi-angle-down layout-submenu-toggler ml-auto" *ngIf="item.items"></i>
            </a>

            <ul *ngIf="item.items && item.visible !== false && submenuVisible()" class="m-0 flex flex-col gap-1 overflow-hidden list-none p-0 pl-4">
                <li app-menuitem *ngFor="let child of item.items; let i = index" [item]="child" [index]="i" [parentKey]="key" [class]="child.class"></li>
            </ul>
        </ng-container>
    `,
    styles: [`
        :host {
            display: block;
        }
    `]
})
export class AppMenuitem {
    @Input() item: any;
    @Input() index: number = 0;
    @Input() @HostBinding('class.layout-root-menuitem') root: boolean = false;
    @Input() parentKey: string = '';

    layoutService = inject(LayoutService);
    router = inject(Router);

    submenuVisible = signal(false);
    key: string = '';

    @HostBinding('class.active-menuitem') get activeClass() {
        return this.submenuVisible();
    }

    constructor() {
        this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
            if (this.item.routerLink) {
                this.updateActiveStateFromRoute();
            }
        });
    }

    ngOnInit() {
        this.key = this.parentKey ? this.parentKey + '-' + this.index : String(this.index);

        if (this.root) {
            this.submenuVisible.set(true);
        }

        if (this.item.routerLink) {
            this.updateActiveStateFromRoute();
        }
    }

    updateActiveStateFromRoute() {
        let active = this.router.isActive(this.item.routerLink[0], { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' });
        if (active) {
            // Logic to keep parents active
        }
    }

    itemClick(event: Event) {
        if (this.item.disabled) {
            event.preventDefault();
            return;
        }

        if (this.item.command) {
            this.item.command({ originalEvent: event, item: this.item });
        }

        if (this.item.items) {
            this.submenuVisible.update((v) => !v);
        }

        if (!this.layoutService.isDesktop()) {
            this.layoutService.layoutState.update(state => ({ ...state, mobileMenuActive: false }));
        }
    }
}
