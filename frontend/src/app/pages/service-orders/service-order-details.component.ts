import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { AutoCompleteModule, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ServiceOrderService } from '../../core/services/service-order.service';
import { ServiceCatalogService } from '../../core/services/service-catalog.service';
import { PartInventoryService } from '../../core/services/part-inventory.service';
import { ServiceOrder, ServiceOrderItem, PartUsage, Service, Part } from '../../core/models/business.models';

@Component({
    selector: 'app-service-order-details',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        CardModule,
        ButtonModule,
        TableModule,
        TagModule,
        DividerModule,
        SelectModule,
        DialogModule,
        InputNumberModule,
        AutoCompleteModule,
        ToastModule,
        ConfirmDialogModule
    ],
    providers: [MessageService, ConfirmationService],
    template: `
        <div class="grid grid-cols-12 gap-6" *ngIf="os()">
            <!-- OS Header -->
            <div class="col-span-12">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b pb-4">
                        <div class="flex items-center gap-4">
                            <p-button icon="pi pi-arrow-left" [text]="true" severity="secondary" [rounded]="true" (click)="onBack()"></p-button>
                            <div>
                                <h1 class="text-3xl font-bold text-surface-900 app-dark:text-surface-0">OS #{{ os()?.orderNumber }}</h1>
                                <p-tag [severity]="getStatusSeverity(os()?.status || '')" [value]="getStatusLabel(os()?.status || '')" [rounded]="true" class="mt-1"></p-tag>
                            </div>
                        </div>
                        <div class="flex gap-2">
                            <p-button label="Imprimir" icon="pi pi-print" [outlined]="true" severity="secondary" styleClass="rounded-xl" (click)="downloadPdf()" [loading]="downloadingPdf()"></p-button>
                            <p-select [options]="availableStatuses" [(ngModel)]="nextStatus" placeholder="Mudar Status" 
                                class="w-60" (onChange)="onStatusChange($event)"></p-select>
                        </div>
                    </div>

                    <div class="grid grid-cols-12 gap-8">
                        <div class="col-span-12 md:col-span-4 border-r pr-8 border-surface">
                            <h3 class="text-xs font-bold text-surface-500 uppercase tracking-widest mb-4">Informações do Veículo</h3>
                            <div class="flex flex-col gap-2">
                                <div class="flex justify-between">
                                    <span class="text-surface-600">Placa:</span>
                                    <span class="font-bold text-primary-600">{{ os()?.vehiclePlate }}</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-surface-600">Modelo:</span>
                                    <span class="font-bold">{{ os()?.vehicleModel }}</span>
                                </div>
                                <div class="flex justify-between text-xs">
                                    <span class="text-surface-500 italic">ID: {{ os()?.vehicleId }}</span>
                                </div>
                            </div>
                        </div>

                        <div class="col-span-12 md:col-span-4 border-r pr-8 border-surface pl-4">
                            <h3 class="text-xs font-bold text-surface-500 uppercase tracking-widest mb-4">Cliente</h3>
                            <div class="flex flex-col gap-2">
                                <div class="font-bold text-lg">{{ os()?.customerName }}</div>
                                <div class="text-surface-600 text-sm italic">ID: {{ os()?.customerId }}</div>
                            </div>
                        </div>

                        <div class="col-span-12 md:col-span-4 pl-4">
                            <h3 class="text-xs font-bold text-surface-500 uppercase tracking-widest mb-4">Resumo Financeiro</h3>
                            <div class="flex flex-col gap-2">
                                <div class="flex justify-between border-b pb-1">
                                    <span class="text-surface-600">Serviços:</span>
                                    <span>{{ os()?.laborTotal | currency:'BRL' }}</span>
                                </div>
                                <div class="flex justify-between border-b pb-1">
                                    <span class="text-surface-600">Peças/Prod:</span>
                                    <span>{{ os()?.partsTotal | currency:'BRL' }}</span>
                                </div>
                                <div class="flex justify-between text-xl font-bold text-primary-600 pt-2">
                                    <span>Total Geral:</span>
                                    <span>{{ os()?.totalAmount | currency:'BRL' }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Items Section -->
            <div class="col-span-12 lg:col-span-7">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900 h-full">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-xl font-bold"><i class="pi pi-wrench mr-2 text-primary-500"></i>Serviços Planejados</h2>
                        <p-button label="Adicionar Serviço" icon="pi pi-plus" size="small" [text]="true" severity="primary" (click)="showAddServiceDialog()"></p-button>
                    </div>

                    <p-table [value]="os()?.items || []" class="p-datatable-sm" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th style="min-width: 250px">Descrição</th>
                                <th class="text-center" style="min-width: 100px">Qtd</th>
                                <th class="text-right" style="min-width: 120px">Preço</th>
                                <th class="text-center" style="min-width: 100px">Status</th>
                                <th class="text-center" style="min-width: 50px"></th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-item>
                            <tr>
                                <td>{{ item.serviceName }}</td>
                                <td class="text-center">{{ item.quantity }}</td>
                                <td class="text-right">{{ item.unitPrice | currency:'BRL' }}</td>
                                <td class="text-center">
                                    <span class="text-xs uppercase px-2 py-1 bg-surface-100 rounded-full">{{ item.status }}</span>
                                </td>
                                <td class="text-center">
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" severity="danger" size="small" (click)="onRemoveItem(item)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="emptymessage">
                            <tr><td colspan="5" class="py-4 text-center text-surface-500 italic">Nenhum serviço adicionado.</td></tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>

            <!-- Parts Section -->
            <div class="col-span-12 lg:col-span-5">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900 h-full">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-xl font-bold"><i class="pi pi-box mr-2 text-primary-500"></i>Peças e Insumos</h2>
                        <p-button label="Adicionar Peça" icon="pi pi-plus" size="small" [text]="true" severity="primary" (click)="showAddPartDialog()"></p-button>
                    </div>

                    <p-table [value]="os()?.partUsages || []" class="p-datatable-sm" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th style="min-width: 200px">Descrição</th>
                                <th class="text-center" style="min-width: 60px">Qtd</th>
                                <th class="text-right" style="min-width: 100px">Subtotal</th>
                                <th class="text-center" style="min-width: 50px"></th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-usage>
                            <tr>
                                <td>{{ usage.partName }}</td>
                                <td class="text-center">{{ usage.quantity }}</td>
                                <td class="text-right">{{ usage.totalPrice | currency:'BRL' }}</td>
                                <td class="text-center">
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" severity="danger" size="small" (click)="onRemovePart(usage)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="emptymessage">
                            <tr><td colspan="4" class="py-4 text-center text-surface-500 italic">Nenhuma peça utilizada.</td></tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <!-- Add Service Dialog -->
        <p-dialog [(visible)]="displayServiceDialog" [header]="'Adicionar Serviço'" [modal]="true" class="p-fluid" [style]="{width: '500px'}">
            <div class="flex flex-col gap-4 mt-2">
                <div class="field">
                    <label class="font-bold">Serviço</label>
                    <p-autoComplete [(ngModel)]="selectedService" [suggestions]="filteredCatalog" 
                        (completeMethod)="searchCatalog($event)" field="description" 
                        [forceSelection]="true" placeholder="Busque no catálogo..." appendTo="body">
                        <ng-template let-s pTemplate="item">
                            <div class="flex justify-between w-full">
                                <span>{{ s.name }}</span>
                                <span class="text-primary-500 font-bold">{{ s.price | currency:'BRL' }}</span>
                            </div>
                        </ng-template>
                    </p-autoComplete>
                </div>
                <div class="field">
                    <label class="font-bold">Quantidade</label>
                    <p-inputNumber [(ngModel)]="itemQuantity" [min]="1" [showButtons]="true"></p-inputNumber>
                </div>
            </div>
            <ng-template pTemplate="footer">
                <p-button label="Adicionar" icon="pi pi-check" (click)="onAddService()" [disabled]="!selectedService"></p-button>
            </ng-template>
        </p-dialog>

        <!-- Add Part Dialog -->
        <p-dialog [(visible)]="displayPartDialog" [header]="'Adicionar Peça'" [modal]="true" class="p-fluid" [style]="{width: '500px'}">
            <div class="flex flex-col gap-4 mt-2">
                <div class="field">
                    <label class="font-bold">Peça</label>
                    <p-autoComplete [(ngModel)]="selectedPart" [suggestions]="filteredInventory" 
                        (completeMethod)="searchInventory($event)" field="name" 
                        [forceSelection]="true" placeholder="Busque no estoque..." appendTo="body">
                        <ng-template let-p pTemplate="item">
                            <div class="flex flex-col">
                                <div class="flex justify-between w-full font-bold">
                                    <span>{{ p.name }}</span>
                                    <span class="text-primary-500">{{ p.salePrice | currency:'BRL' }}</span>
                                </div>
                                <div class="text-xs text-surface-500">Marca: {{ p.brand }} | Estoque: {{ p.stockQuantity }}</div>
                            </div>
                        </ng-template>
                    </p-autoComplete>
                </div>
                <div class="field">
                    <label class="font-bold">Quantidade</label>
                    <p-inputNumber [(ngModel)]="partQuantity" [min]="1" [showButtons]="true"></p-inputNumber>
                </div>
            </div>
            <ng-template pTemplate="footer">
                <p-button label="Adicionar" icon="pi pi-check" (click)="onAddPart()" [disabled]="!selectedPart"></p-button>
            </ng-template>
        </p-dialog>

        <p-confirmDialog [style]="{width: '450px'}" acceptLabel="Sim" rejectLabel="Não"></p-confirmDialog>
        <p-toast></p-toast>
        <div *ngIf="loading() && !os()" class="flex justify-center items-center min-h-[50vh]">
            <i class="pi pi-spin pi-spinner text-4xl text-primary-500"></i>
        </div>
    `
})
export class ServiceOrderDetailsComponent implements OnInit {
    route = inject(ActivatedRoute);
    router = inject(Router);
    osService = inject(ServiceOrderService);
    catalogService = inject(ServiceCatalogService);
    inventoryService = inject(PartInventoryService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    os = signal<ServiceOrder | null>(null);
    loading = signal(true);
    saving = signal(false);
    downloadingPdf = signal(false);
    nextStatus: any = null;

    availableStatuses = [
        { label: 'Em Execução', value: 'IN_PROGRESS' },
        { label: 'Aguardando Peças', value: 'WAITING_PARTS' },
        { label: 'Aguardando Aprovação', value: 'WAITING_APPROVAL' },
        { label: 'Aprovada / Iniciar', value: 'APPROVED' },
        { label: 'Finalizada', value: 'COMPLETED' },
        { label: 'Entregue / Faturar', value: 'DELIVERED' },
        { label: 'Cancelada', value: 'CANCELED' }
    ];

    // Catalog/Inventory Dialogs
    displayServiceDialog = false;
    displayPartDialog = false;

    selectedService: any = null;
    itemQuantity = 1;
    filteredCatalog: Service[] = [];

    selectedPart: any = null;
    partQuantity = 1;
    filteredInventory: Part[] = [];

    ngOnInit() {
        const id = this.route.snapshot.params['id'];
        if (id) {
            this.loadOS(id);
        }
    }

    loadOS(id: string) {
        this.loading.set(true);
        this.osService.findById(id).subscribe({
            next: (data) => {
                this.os.set(data);
                this.loading.set(false);
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível carregar a OS.' });
                this.loading.set(false);
            }
        });
    }

    onBack() {
        this.router.navigate(['/services']);
    }

    downloadPdf() {
        const id = this.os()?.id;
        if (!id) return;

        this.downloadingPdf.set(true);
        this.osService.downloadPdf(id).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `ordem_servico_${this.os()?.orderNumber || id}.pdf`;
                link.click();
                window.URL.revokeObjectURL(url);
                this.downloadingPdf.set(false);
            },
            error: (err) => {
                console.error('Erro ao baixar o PDF:', err);
                // Notification service should be here in a real scenario
                this.downloadingPdf.set(false);
            }
        });
    }

    // Status Management
    onStatusChange(event: any) {
        const osId = this.os()?.id;
        if (!osId) return;

        this.confirmationService.confirm({
            message: `Deseja realmente alterar o status para "${this.getStatusLabel(event.value)}"?`,
            header: 'Confirmação de Status',
            accept: () => {
                this.osService.updateStatus(osId, event.value).subscribe({
                    next: (updated) => {
                        this.os.set(updated);
                        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Status atualizado.' });
                        this.nextStatus = null;
                    }
                });
            },
            reject: () => {
                this.nextStatus = null;
            }
        });
    }

    // Services Logic
    showAddServiceDialog() {
        this.selectedService = null;
        this.itemQuantity = 1;
        this.displayServiceDialog = true;
    }

    searchCatalog(event: AutoCompleteCompleteEvent) {
        this.catalogService.findAll(0, 10, { name: event.query }).subscribe(res => {
            this.filteredCatalog = res.content;
        });
    }

    onAddService() {
        const osId = this.os()?.id;
        if (!osId || !this.selectedService) return;

        this.osService.addItem(osId, {
            serviceId: this.selectedService.id,
            quantity: this.itemQuantity,
            unitPrice: this.selectedService.price
        }).subscribe({
            next: () => {
                this.loadOS(osId);
                this.displayServiceDialog = false;
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Serviço adicionado.' });
            }
        });
    }

    onRemoveItem(item: ServiceOrderItem) {
        const osId = this.os()?.id;
        if (!osId) return;

        this.confirmationService.confirm({
            message: 'Remover este serviço da OS?',
            accept: () => {
                this.osService.removeItem(osId, item.id).subscribe(() => {
                    this.loadOS(osId);
                });
            }
        });
    }

    // Parts Logic
    showAddPartDialog() {
        this.selectedPart = null;
        this.partQuantity = 1;
        this.displayPartDialog = true;
    }

    searchInventory(event: AutoCompleteCompleteEvent) {
        this.inventoryService.findAll(0, 10, { name: event.query }).subscribe(res => {
            this.filteredInventory = res.content;
        });
    }

    onAddPart() {
        const osId = this.os()?.id;
        if (!osId || !this.selectedPart) return;

        this.osService.addPart(osId, {
            partId: this.selectedPart.id,
            quantity: this.partQuantity
        }).subscribe({
            next: () => {
                this.loadOS(osId);
                this.displayPartDialog = false;
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Peça adicionada.' });
            }
        });
    }

    onRemovePart(usage: PartUsage) {
        const osId = this.os()?.id;
        if (!osId) return;

        this.confirmationService.confirm({
            message: 'Remover esta peça da OS?',
            accept: () => {
                this.osService.removePart(osId, usage.id).subscribe(() => {
                    this.loadOS(osId);
                });
            }
        });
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
