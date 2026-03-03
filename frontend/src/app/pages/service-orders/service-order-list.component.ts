import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ServiceOrderService } from '../../core/services/service-order.service';
import { ServiceOrder, PageResponse } from '../../core/models/business.models';

@Component({
    selector: 'app-service-order-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        TableModule,
        ButtonModule,
        InputTextModule,
        TooltipModule,
        TagModule,
        ToastModule
    ],
    providers: [MessageService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <h1 class="text-2xl font-bold">Ordens de Serviço</h1>
                        <div class="flex gap-2">
                            <p-button label="Nova OS" icon="pi pi-plus" severity="primary" styleClass="rounded-xl" (click)="onCreate()"></p-button>
                        </div>
                    </div>

                    <p-table #dt [value]="orders()" [lazy]="true" (onLazyLoad)="loadOrders($event)"
                        [paginator]="true" [rows]="10" [totalRecords]="totalRecords()" [loading]="loading()"
                        [rowsPerPageOptions]="[5, 10, 20, 50]" class="p-datatable-sm"
                        responsiveLayout="scroll" [showCurrentPageReport]="true"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} ordens">
                        
                        <ng-template pTemplate="caption">
                            <div class="flex flex-wrap gap-4 items-center">
                                <span class="p-input-icon-left w-full md:w-80">
                                    <i class="pi pi-search"></i>
                                    <input pInputText type="text" (input)="onGlobalFilter($event)" placeholder="Buscar por número, placa ou cliente..." class="w-full rounded-xl" />
                                </span>
                            </div>
                        </ng-template>

                        <ng-template pTemplate="header">
                            <tr>
                                <th pSortableColumn="orderNumber" style="min-width: 120px">Número <p-sortIcon field="orderNumber"></p-sortIcon></th>
                                <th style="min-width: 150px">Veículo / Placa</th>
                                <th style="min-width: 200px">Cliente</th>
                                <th pSortableColumn="entryDate" style="min-width: 150px">Data Entrada <p-sortIcon field="entryDate"></p-sortIcon></th>
                                <th style="min-width: 120px" class="text-center">Status</th>
                                <th style="min-width: 120px" class="text-right">Total</th>
                                <th style="min-width: 120px" class="text-center">Ações</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-order>
                            <tr>
                                <td>
                                    <span class="font-bold text-primary-600 app-dark:text-primary-400">#{{ order.orderNumber }}</span>
                                </td>
                                <td>
                                    <div class="flex flex-col">
                                        <span class="font-medium">{{ order.vehiclePlate }}</span>
                                        <span class="text-xs text-surface-500">{{ order.vehicleModel }}</span>
                                    </div>
                                </td>
                                <td>{{ order.customerName }}</td>
                                <td>{{ order.entryDate | date:'dd/MM/yyyy HH:mm' }}</td>
                                <td class="text-center">
                                    <p-tag [severity]="getStatusSeverity(order.status)" [value]="getStatusLabel(order.status)" [rounded]="true"></p-tag>
                                </td>
                                <td class="text-right font-bold">{{ order.totalAmount | currency:'BRL' }}</td>
                                <td class="text-center">
                                    <div class="flex justify-center gap-2">
                                        <p-button icon="pi pi-eye" [rounded]="true" severity="info" pTooltip="Ver Detalhes" (click)="onViewDetails(order)"></p-button>
                                        <p-button icon="pi pi-print" [rounded]="true" severity="secondary" pTooltip="Imprimir"></p-button>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="emptymessage">
                            <tr>
                                <td colspan="7" class="text-center py-8">Nenhuma ordem de serviço encontrada.</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
        <p-toast></p-toast>
    `
})
export class ServiceOrderListComponent implements OnInit {
    osService = inject(ServiceOrderService);
    messageService = inject(MessageService);
    router = inject(Router);

    orders = signal<ServiceOrder[]>([]);
    totalRecords = signal(0);
    loading = signal(false);

    filters: any = {};

    ngOnInit() { }

    loadOrders(event: TableLazyLoadEvent) {
        this.loading.set(true);
        const page = (event.first || 0) / (event.rows || 10);
        const size = event.rows || 10;

        this.osService.findAll(page, size, this.filters).subscribe({
            next: (response: PageResponse<ServiceOrder>) => {
                this.orders.set(response.content);
                this.totalRecords.set(response.totalElements);
                this.loading.set(false);
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar ordens de serviço.' });
                this.loading.set(false);
            }
        });
    }

    onGlobalFilter(event: any) {
        const val = event.target.value;
        this.filters.orderNumber = val;
        this.loadOrders({ first: 0, rows: 10 });
    }

    onCreate() {
        // Will implement a "Select Vehicle" step first
        this.router.navigate(['/service-orders/new']);
    }

    onViewDetails(order: ServiceOrder) {
        this.router.navigate(['/service-orders', order.id]);
    }

    getStatusSeverity(status: string): "success" | "info" | "warn" | "danger" | "secondary" | "contrast" | undefined {
        switch (status) {
            case 'OPEN': return 'info';
            case 'IN_PROGRESS': return 'info';
            case 'WAITING_PARTS': return 'warn';
            case 'WAITING_APPROVAL': return 'secondary';
            case 'APPROVED': return 'success';
            case 'COMPLETED': return 'success';
            case 'DELIVERED': return 'success';
            case 'CANCELED': return 'danger';
            default: return 'info';
        }
    }

    getStatusLabel(status: string): string {
        switch (status) {
            case 'OPEN': return 'Aberta';
            case 'IN_PROGRESS': return 'Em Execução';
            case 'WAITING_PARTS': return 'Aguard. Peças';
            case 'WAITING_APPROVAL': return 'Aguard. Aprovação';
            case 'APPROVED': return 'Aprovada';
            case 'COMPLETED': return 'Finalizada';
            case 'DELIVERED': return 'Entregue';
            case 'CANCELED': return 'Cancelada';
            default: return status;
        }
    }
}
