import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule as PrimeConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CustomerService } from '../../core/services/customer.service';
import { Customer, PageResponse } from '../../core/models/business.models';
import { CustomerFormComponent } from './customer-form.component';

@Component({
    selector: 'app-customer-list',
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
        PrimeConfirmDialogModule,
        CustomerFormComponent
    ],
    providers: [MessageService, ConfirmationService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <h1 class="text-2xl font-bold">Clientes</h1>
                        <div class="flex gap-2">
                            <p-button label="Novo Cliente" icon="pi pi-plus" severity="primary" styleClass="rounded-xl" (click)="onCreate()"></p-button>
                        </div>
                    </div>

                    <p-table #dt [value]="customers()" [lazy]="true" (onLazyLoad)="loadCustomers($event)"
                        [paginator]="true" [rows]="10" [totalRecords]="totalRecords()" [loading]="loading()"
                        [rowsPerPageOptions]="[5, 10, 20, 50]" class="p-datatable-sm"
                        responsiveLayout="scroll" [showCurrentPageReport]="true"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} clientes">
                        
                        <ng-template pTemplate="caption">
                            <div class="flex flex-wrap gap-4 items-center">
                                <span class="p-input-icon-left w-full md:w-80">
                                    <i class="pi pi-search"></i>
                                    <input pInputText type="text" (input)="onGlobalFilter($event)" placeholder="Buscar por nome ou CPF/CNPJ..." class="w-full rounded-xl" />
                                </span>
                            </div>
                        </ng-template>

                        <ng-template pTemplate="header">
                            <tr>
                                <th pSortableColumn="name" style="min-width: 250px">Nome <p-sortIcon field="name"></p-sortIcon></th>
                                <th style="min-width: 150px">CPF/CNPJ</th>
                                <th style="min-width: 200px">Contato</th>
                                <th style="min-width: 150px">Localização</th>
                                <th style="min-width: 100px" class="text-center">Status</th>
                                <th style="min-width: 150px" class="text-center">Ações</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-customer>
                            <tr>
                                <td>
                                    <span class="font-bold text-surface-900 app-dark:text-surface-0">{{ customer.name }}</span>
                                    <div class="text-xs text-surface-500 mt-1 uppercase">{{ customer.personType }}</div>
                                </td>
                                <td>{{ customer.cpfCnpj }}</td>
                                <td>
                                    <div class="flex flex-col gap-1">
                                        <span class="text-sm"><i class="pi pi-phone mr-2 text-primary-500"></i>{{ customer.phone }}</span>
                                        <span class="text-xs text-surface-500"><i class="pi pi-envelope mr-2 text-primary-500"></i>{{ customer.email }}</span>
                                    </div>
                                </td>
                                <td>
                                    <span class="text-sm">{{ customer.city }} - {{ customer.state }}</span>
                                </td>
                                <td class="text-center">
                                    <p-tag [severity]="customer.active ? 'success' : 'danger'" [value]="customer.active ? 'ATIVO' : 'INATIVO'" [rounded]="true"></p-tag>
                                </td>
                                <td class="text-center">
                                    <div class="flex justify-center gap-2">
                                        <p-button icon="pi pi-pencil" [rounded]="true" severity="info" pTooltip="Editar" (click)="onEdit(customer)"></p-button>
                                        <p-button icon="pi pi-history" [rounded]="true" severity="secondary" pTooltip="Histórico OS"></p-button>
                                        <p-button [icon]="customer.active ? 'pi pi-user-minus' : 'pi pi-user-plus'" 
                                            [rounded]="true" [severity]="customer.active ? 'danger' : 'success'"
                                            [pTooltip]="customer.active ? 'Desativar' : 'Ativar'" (click)="onToggleActive(customer)"></p-button>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="emptymessage">
                            <tr>
                                <td colspan="6" class="text-center py-8">Nenhum cliente encontrado.</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <app-customer-form [visible]="displayForm()" [customer]="selectedCustomer()" 
            (onCloseEvent)="onDisplayFormChange(false)" (onSaveEvent)="loadCustomers({ first: 0, rows: 10 })">
        </app-customer-form>

        <p-confirmDialog [style]="{width: '450px'}" acceptLabel="Sim" rejectLabel="Não" accentButtonStyleClass="p-button-danger"></p-confirmDialog>
        <p-toast></p-toast>
    `
})
export class CustomerListComponent implements OnInit {
    customerService = inject(CustomerService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    customers = signal<Customer[]>([]);
    totalRecords = signal(0);
    loading = signal(false);

    // Form control
    displayForm = signal(false);
    selectedCustomer = signal<Customer | null>(null);

    filters: any = {
        name: '',
        cpfCnpj: ''
    };

    ngOnInit() { }

    loadCustomers(event: TableLazyLoadEvent) {
        this.loading.set(true);
        const page = (event.first || 0) / (event.rows || 10);
        const size = event.rows || 10;

        this.customerService.findAll(page, size, this.filters).subscribe({
            next: (response: PageResponse<Customer>) => {
                this.customers.set(response.content);
                this.totalRecords.set(response.totalElements);
                this.loading.set(false);
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar clientes.' });
                this.loading.set(false);
            }
        });
    }

    onGlobalFilter(event: any) {
        const val = event.target.value;
        this.filters.name = val;
        this.loadCustomers({ first: 0, rows: 10 });
    }

    onEdit(customer: Customer) {
        this.selectedCustomer.set(customer);
        this.displayForm.set(true);
    }

    onCreate() {
        this.selectedCustomer.set(null);
        this.displayForm.set(true);
    }

    onDisplayFormChange(visible: boolean) {
        this.displayForm.set(visible);
        if (!visible) this.selectedCustomer.set(null);
    }

    onToggleActive(customer: Customer) {
        this.confirmationService.confirm({
            message: `Tem certeza que deseja ${customer.active ? 'desativar' : 'ativar'} o cliente <b>${customer.name}</b>?`,
            header: 'Confirmação',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.customerService.toggleActive(customer.id).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Cliente ${customer.active ? 'desativado' : 'ativado'} com sucesso.` });
                        this.loadCustomers({ first: 0, rows: 10 });
                    },
                    error: (err) => {
                        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível alterar o status do cliente.' });
                    }
                });
            }
        });
    }
}
