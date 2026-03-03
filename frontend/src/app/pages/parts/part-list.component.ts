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
import { PartInventoryService } from '../../core/services/part-inventory.service';
import { Part, PageResponse } from '../../core/models/business.models';
import { PartFormComponent } from './part-form.component';

@Component({
    selector: 'app-part-list',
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
        PartFormComponent
    ],
    providers: [MessageService, ConfirmationService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <h1 class="text-2xl font-bold">Estoque de Peças</h1>
                        <div class="flex gap-2">
                            <p-button label="Nova Peça" icon="pi pi-plus" severity="primary" styleClass="rounded-xl" (click)="onCreate()"></p-button>
                        </div>
                    </div>

                    <p-table #dt [value]="parts()" [lazy]="true" (onLazyLoad)="loadParts($event)"
                        [paginator]="true" [rows]="10" [totalRecords]="totalRecords()" [loading]="loading()"
                        [rowsPerPageOptions]="[5, 10, 20, 50]" class="p-datatable-sm"
                        responsiveLayout="scroll" [showCurrentPageReport]="true"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} peças">
                        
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
                                <th pSortableColumn="code" style="min-width: 100px">Código <p-sortIcon field="code"></p-sortIcon></th>
                                <th pSortableColumn="name" style="min-width: 200px">Nome <p-sortIcon field="name"></p-sortIcon></th>
                                <th style="min-width: 120px">Categoria</th>
                                <th style="min-width: 120px">Marca</th>
                                <th pSortableColumn="stockQuantity" style="min-width: 100px" class="text-center">Estoque <p-sortIcon field="stockQuantity"></p-sortIcon></th>
                                <th pSortableColumn="salePrice" style="min-width: 120px" class="text-center">Preço Venda <p-sortIcon field="salePrice"></p-sortIcon></th>
                                <th style="min-width: 100px" class="text-center">Status</th>
                                <th style="min-width: 120px" class="text-center">Ações</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-part>
                            <tr>
                                <td>
                                    <span class="font-bold text-surface-900 app-dark:text-surface-0">{{ part.code }}</span>
                                </td>
                                <td>
                                    <div class="font-medium">{{ part.name }}</div>
                                    <div class="text-xs text-surface-500">{{ part.description }}</div>
                                </td>
                                <td>
                                    <p-tag [value]="part.category" severity="secondary" [rounded]="true"></p-tag>
                                </td>
                                <td>{{ part.brand }}</td>
                                <td class="text-center">
                                    <span [class]="part.stockQuantity <= part.minStockLevel ? 'text-red-500 font-bold' : ''">
                                        {{ part.stockQuantity }}
                                    </span>
                                    <div class="text-[10px] text-surface-500">Min: {{ part.minStockLevel }}</div>
                                </td>
                                <td class="text-center font-bold text-primary">{{ part.salePrice | currency:'BRL' }}</td>
                                <td class="text-center">
                                    <p-tag [severity]="part.active ? 'success' : 'danger'" [value]="part.active ? 'ATIVO' : 'INATIVO'" [rounded]="true"></p-tag>
                                </td>
                                <td class="text-center">
                                    <div class="flex justify-center gap-2">
                                        <p-button icon="pi pi-pencil" [rounded]="true" severity="info" pTooltip="Editar" (click)="onEdit(part)"></p-button>
                                        <p-button [icon]="part.active ? 'pi pi-trash' : 'pi pi-refresh'" 
                                            [rounded]="true" [severity]="part.active ? 'danger' : 'success'"
                                            [pTooltip]="part.active ? 'Desativar' : 'Ativar'" (click)="onToggleActive(part)"></p-button>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="emptymessage">
                            <tr>
                                <td colspan="7" class="text-center py-8">Nenhuma peça encontrada.</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <app-part-form [visible]="displayForm()" [part]="selectedPart()" 
            (onCloseEvent)="onDisplayFormChange(false)" (onSaveEvent)="loadParts({ first: 0, rows: 10 })">
        </app-part-form>

        <p-confirmDialog [style]="{width: '450px'}" acceptLabel="Sim" rejectLabel="Não" accentButtonStyleClass="p-button-danger"></p-confirmDialog>
        <p-toast></p-toast>
    `
})
export class PartListComponent implements OnInit {
    partInventoryService = inject(PartInventoryService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    parts = signal<Part[]>([]);
    totalRecords = signal(0);
    loading = signal(false);

    // Form control
    displayForm = signal(false);
    selectedPart = signal<Part | null>(null);

    filters: any = {
        name: '',
        code: ''
    };

    ngOnInit() { }

    loadParts(event: TableLazyLoadEvent) {
        this.loading.set(true);
        const page = (event.first || 0) / (event.rows || 10);
        const size = event.rows || 10;

        this.partInventoryService.findAll(page, size, this.filters).subscribe({
            next: (response: PageResponse<Part>) => {
                this.parts.set(response.content);
                this.totalRecords.set(response.totalElements);
                this.loading.set(false);
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar catálogo de peças.' });
                this.loading.set(false);
            }
        });
    }

    onGlobalFilter(event: any) {
        const val = event.target.value;
        this.filters.name = val;
        this.loadParts({ first: 0, rows: 10 });
    }

    onEdit(part: Part) {
        this.selectedPart.set(part);
        this.displayForm.set(true);
    }

    onCreate() {
        this.selectedPart.set(null);
        this.displayForm.set(true);
    }

    onDisplayFormChange(visible: boolean) {
        this.displayForm.set(visible);
        if (!visible) this.selectedPart.set(null);
    }

    onToggleActive(part: Part) {
        this.confirmationService.confirm({
            message: `Tem certeza que deseja ${part.active ? 'desativar' : 'ativar'} a peça <b>${part.description}</b>?`,
            header: 'Confirmação',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.partInventoryService.toggleActive(part.id).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Peça ${part.active ? 'desativada' : 'ativada'} com sucesso.` });
                        this.loadParts({ first: 0, rows: 10 });
                    },
                    error: (err) => {
                        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível alterar o status da peça.' });
                    }
                });
            }
        });
    }
}
