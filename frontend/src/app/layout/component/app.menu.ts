import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppMenuitem } from './app.menuitem';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem],
    template: `
        <ul class="layout-menu m-0 list-none p-0 flex flex-col gap-2">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator h-px bg-surface-200 my-2 dark:bg-surface-800"></li>
            </ng-container>
        </ul>
    `
})
export class AppMenu implements OnInit {
    model: any[] = [];

    ngOnInit() {
        this.model = [
            {
                label: 'Principal',
                items: [
                    { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard'] }
                ]
            },
            {
                label: 'Operacional',
                items: [
                    { label: 'Ordens de Serviço', icon: 'pi pi-fw pi-file-edit', routerLink: ['/service-orders'] },
                    { label: 'Clientes', icon: 'pi pi-fw pi-users', routerLink: ['/customers'] },
                    { label: 'Veículos', icon: 'pi pi-fw pi-car', routerLink: ['/vehicles'] }
                ]
            },
            {
                label: 'Catálogo & Estoque',
                items: [
                    { label: 'Serviços', icon: 'pi pi-fw pi-wrench', routerLink: ['/services'] },
                    { label: 'Peças', icon: 'pi pi-fw pi-box', routerLink: ['/parts'] }
                ]
            },
            {
                label: 'Relatórios',
                items: [
                    { label: 'Geral', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/reports'] }
                ]
            },
            {
                label: 'Administração',
                items: [
                    { label: 'Usuários', icon: 'pi pi-fw pi-user-plus', routerLink: ['/users'] }
                ]
            }
        ];
    }
}
