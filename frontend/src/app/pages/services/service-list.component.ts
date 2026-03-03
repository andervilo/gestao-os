import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ServiceCatalogService } from '../../core/services/service-catalog.service';
import { Service, PageResponse } from '../../core/models/business.models';
import { ServiceFormComponent } from './service-form.component';

@Component({
    selector: 'app-service-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        TableModule,
        ButtonModule,
        InputTextModule,
        TooltipModule,
        TagModule,
        ToastModule,
        ConfirmDialogModule,
        ServiceFormComponent
    ],
    providers: [MessageService, ConfirmationService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <h1 class="text-2xl font-bold">Catálogo de Serviços</h1>
                        <div class="flex gap-2">
                            <p-button label="Novo Serviço" icon="pi pi-plus" severity="primary" styleClass="rounded-xl" (click)="onCreate()"></p-button>
                        </div>
                    </div>

                    <p-table #dt [value]="services()" [lazy]="true" (onLazyLoad)="loadServices($event)"
                        [paginator]="true" [rows]="10" [totalRecords]="totalRecords()" [loading]="loading()"
                        [rowsPerPageOptions]="[5, 10, 20, 50]" class="p-datatable-sm"
                        responsiveLayout="scroll" [showCurrentPageReport]="true"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} serviços">
                        
                        <ng-template pTemplate="caption">
                            <div class="flex flex-wrap gap-4 items-center">
                                <span class="p-input-icon-left w-full md:w-80">
                                    <i class="pi pi-search"></i>
                                    <input pInputText type="text" (input)="onGlobalFilter($event)" placeholder="Buscar por nome ou código..." class="w-full rounded-xl" />
                                </span>
                            </div>
                        </ng-template>

                        <ng-template pTemplate="header">
                            <tr>
                                <th pSortableColumn="code" style="min-width: 150px">Código <p-sortIcon field="code"></p-sortIcon></th>
                                <th pSortableColumn="name" style="min-width: 250px">Nome <p-sortIcon field="name"></p-sortIcon></th>
                                <th pSortableColumn="category" style="min-width: 150px">Categoria <p-sortIcon field="category"></p-sortIcon></th>
                                <th pSortableColumn="price" style="min-width: 150px">Preço Padrão <p-sortIcon field="price"></p-sortIcon></th>
                                <th style="min-width: 100px" class="text-center">Status</th>
                                <th style="min-width: 150px" class="text-center">Ações</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-service>
                            <tr>
                                <td>
                                    <span class="font-bold text-surface-900 app-dark:text-surface-0">{{ service.code }}</span>
                                </td>
                                <td>{{ service.name }}</td>
                                <td>{{ service.category }}</td>
                                <td>{{ service.price | currency:'BRL' }}</td>
                                <td class="text-center">
                                    <p-tag [severity]="service.active ? 'success' : 'danger'" [value]="service.active ? 'ATIVO' : 'INATIVO'" [rounded]="true"></p-tag>
                                </td>
                                <td class="text-center">
                                    <div class="flex justify-center gap-2">
                                        <p-button icon="pi pi-pencil" [rounded]="true" severity="info" pTooltip="Editar" (click)="onEdit(service)"></p-button>
                                        <p-button [icon]="service.active ? 'pi pi-trash' : 'pi pi-refresh'" 
                                            [rounded]="true" [severity]="service.active ? 'danger' : 'success'"
                                            [pTooltip]="service.active ? 'Desativar' : 'Ativar'" (click)="onToggleActive(service)"></p-button>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="emptymessage">
                            <tr>
                                <td colspan="5" class="text-center py-8">Nenhum serviço encontrado.</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <app-service-form [visible]="displayForm()" [service]="selectedService()" 
            (onCloseEvent)="onDisplayFormChange(false)" (onSaveEvent)="loadServices({ first: 0, rows: 10 })">
        </app-service-form>

        <p-confirmDialog [style]="{width: '450px'}" acceptLabel="Sim" rejectLabel="Não" accentButtonStyleClass="p-button-danger"></p-confirmDialog>
        <p-toast></p-toast>
    `
})
export class ServiceListComponent implements OnInit {
    serviceCatalogService = inject(ServiceCatalogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    services = signal<Service[]>([]);
    totalRecords = signal(0);
    loading = signal(false);

    // Form control
    displayForm = signal(false);
    selectedService = signal<Service | null>(null);

    filters: any = {
        name: '',
        code: ''
    };

    ngOnInit() { }

    loadServices(event: TableLazyLoadEvent) {
        this.loading.set(true);
        const page = (event.first || 0) / (event.rows || 10);
        const size = event.rows || 10;

        this.serviceCatalogService.findAll(page, size, this.filters).subscribe({
            next: (response: PageResponse<Service>) => {
                this.services.set(response.content);
                this.totalRecords.set(response.totalElements);
                this.loading.set(false);
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar serviços.' });
                this.loading.set(false);
            }
        });
    }

    onGlobalFilter(event: any) {
        const val = event.target.value;
        this.filters.name = val;
        this.loadServices({ first: 0, rows: 10 });
    }

    onEdit(service: Service) {
        this.selectedService.set(service);
        this.displayForm.set(true);
    }

    onCreate() {
        this.selectedService.set(null);
        this.displayForm.set(true);
    }

    onDisplayFormChange(visible: boolean) {
        this.displayForm.set(visible);
        if (!visible) this.selectedService.set(null);
    }

    onToggleActive(service: Service) {
        this.confirmationService.confirm({
            message: `Tem certeza que deseja ${service.active ? 'desativar' : 'ativar'} o serviço <b>${service.description}</b>?`,
            header: 'Confirmação',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.serviceCatalogService.toggleActive(service.id).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Serviço ${service.active ? 'desativado' : 'ativado'} com sucesso.` });
                        this.loadServices({ first: 0, rows: 10 });
                    },
                    error: (err) => {
                        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível alterar o status do serviço.' });
                    }
                });
            }
        });
    }
}
