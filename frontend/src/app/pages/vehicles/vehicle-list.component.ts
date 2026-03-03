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
import { VehicleService } from '../../core/services/vehicle.service';
import { Vehicle, PageResponse } from '../../core/models/business.models';
import { VehicleFormComponent } from './vehicle-form.component';

@Component({
    selector: 'app-vehicle-list',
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
        VehicleFormComponent
    ],
    providers: [MessageService, ConfirmationService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <h1 class="text-2xl font-bold">Veículos</h1>
                        <div class="flex gap-2">
                            <p-button label="Novo Veículo" icon="pi pi-plus" severity="primary" styleClass="rounded-xl" (click)="onCreate()"></p-button>
                        </div>
                    </div>

                    <p-table #dt [value]="vehicles()" [lazy]="true" (onLazyLoad)="loadVehicles($event)"
                        [paginator]="true" [rows]="10" [totalRecords]="totalRecords()" [loading]="loading()"
                        [rowsPerPageOptions]="[5, 10, 20, 50]" class="p-datatable-sm"
                        responsiveLayout="scroll" [showCurrentPageReport]="true"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} veículos">
                        
                        <ng-template pTemplate="caption">
                            <div class="flex flex-wrap gap-4 items-center">
                                <span class="p-input-icon-left w-full md:w-80">
                                    <i class="pi pi-search"></i>
                                    <input pInputText type="text" (input)="onGlobalFilter($event)" placeholder="Buscar por placa, modelo ou marca..." class="w-full rounded-xl" />
                                </span>
                            </div>
                        </ng-template>

                        <ng-template pTemplate="header">
                            <tr>
                                <th pSortableColumn="licensePlate" style="min-width: 120px">Placa <p-sortIcon field="licensePlate"></p-sortIcon></th>
                                <th style="min-width: 200px">Veículo (Marca/Modelo)</th>
                                <th style="min-width: 200px">Proprietário</th>
                                <th style="min-width: 150px">Ano / Cor</th>
                                <th style="min-width: 100px" class="text-center">Status</th>
                                <th style="min-width: 150px" class="text-center">Ações</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-vehicle>
                            <tr>
                                <td>
                                    <span class="font-bold text-primary-600 app-dark:text-primary-400">{{ vehicle.licensePlate }}</span>
                                </td>
                                <td>
                                    <span class="font-medium text-surface-900 app-dark:text-surface-0">{{ vehicle.brand }} {{ vehicle.model }}</span>
                                </td>
                                <td>
                                    <span class="font-bold">{{ vehicle.customerName }}</span>
                                    <div class="text-xs text-surface-500 mt-1">ID: {{ vehicle.customerId }}</div>
                                </td>
                                <td>
                                    <span class="text-sm">{{ vehicle.year }} - {{ vehicle.color }}</span>
                                </td>
                                <td class="text-center">
                                    <p-tag [severity]="vehicle.active ? 'success' : 'danger'" [value]="vehicle.active ? 'ATIVO' : 'INATIVO'" [rounded]="true"></p-tag>
                                </td>
                                <td class="text-center">
                                    <div class="flex justify-center gap-2">
                                        <p-button icon="pi pi-pencil" [rounded]="true" severity="info" pTooltip="Editar" (click)="onEdit(vehicle)"></p-button>
                                        <p-button icon="pi pi-history" [rounded]="true" severity="secondary" pTooltip="Histórico de OS"></p-button>
                                        <p-button [icon]="vehicle.active ? 'pi pi-trash' : 'pi pi-refresh'" 
                                            [rounded]="true" [severity]="vehicle.active ? 'danger' : 'success'"
                                            [pTooltip]="vehicle.active ? 'Desativar' : 'Ativar'" (click)="onToggleActive(vehicle)"></p-button>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="emptymessage">
                            <tr>
                                <td colspan="6" class="text-center py-8">Nenhum veículo encontrado.</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <app-vehicle-form [visible]="displayForm()" [vehicle]="selectedVehicle()" 
            (onCloseEvent)="onDisplayFormChange(false)" (onSaveEvent)="loadVehicles({ first: 0, rows: 10 })">
        </app-vehicle-form>

        <p-confirmDialog [style]="{width: '450px'}" acceptLabel="Sim" rejectLabel="Não" accentButtonStyleClass="p-button-danger"></p-confirmDialog>
        <p-toast></p-toast>
    `
})
export class VehicleListComponent implements OnInit {
    vehicleService = inject(VehicleService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    vehicles = signal<Vehicle[]>([]);
    totalRecords = signal(0);
    loading = signal(false);

    // Form control
    displayForm = signal(false);
    selectedVehicle = signal<Vehicle | null>(null);

    filters: any = {
        licensePlate: '',
        model: '',
        brand: ''
    };

    ngOnInit() { }

    loadVehicles(event: TableLazyLoadEvent) {
        this.loading.set(true);
        const page = (event.first || 0) / (event.rows || 10);
        const size = event.rows || 10;

        this.vehicleService.findAll(page, size, this.filters).subscribe({
            next: (response: PageResponse<Vehicle>) => {
                this.vehicles.set(response.content);
                this.totalRecords.set(response.totalElements);
                this.loading.set(false);
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar veículos.' });
                this.loading.set(false);
            }
        });
    }

    onGlobalFilter(event: any) {
        const val = event.target.value;
        this.filters.licensePlate = val;
        this.loadVehicles({ first: 0, rows: 10 });
    }

    onEdit(vehicle: Vehicle) {
        this.selectedVehicle.set(vehicle);
        this.displayForm.set(true);
    }

    onCreate() {
        this.selectedVehicle.set(null);
        this.displayForm.set(true);
    }

    onDisplayFormChange(visible: boolean) {
        this.displayForm.set(visible);
        if (!visible) this.selectedVehicle.set(null);
    }

    onToggleActive(vehicle: Vehicle) {
        this.confirmationService.confirm({
            message: `Tem certeza que deseja ${vehicle.active ? 'desativar' : 'ativar'} o veículo <b>${vehicle.licensePlate}</b>?`,
            header: 'Confirmação',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.vehicleService.toggleActive(vehicle.id).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Veículo ${vehicle.active ? 'desativado' : 'ativado'} com sucesso.` });
                        this.loadVehicles({ first: 0, rows: 10 });
                    },
                    error: (err) => {
                        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível alterar o status do veículo.' });
                    }
                });
            }
        });
    }
}
