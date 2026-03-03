import { Component, Input, Output, EventEmitter, inject, signal, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { PartInventoryService } from '../../core/services/part-inventory.service';
import { Part, PartRequest } from '../../core/models/business.models';

@Component({
    selector: 'app-part-form',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        DialogModule,
        ButtonModule,
        InputTextModule,
        InputNumberModule,
        SelectModule,
        ToastModule
    ],
    providers: [MessageService],
    template: `
        <p-dialog [(visible)]="visible" [style]="{width: '700px'}" [header]="part ? 'Editar Peça' : 'Nova Peça'" [modal]="true" (onHide)="onClose()">
            <ng-template pTemplate="content">
                <form [formGroup]="form" class="grid grid-cols-12 gap-4 pt-2">
                    <div class="col-span-12 md:col-span-4">
                        <label for="code" class="font-bold block mb-2">Código SKU</label>
                        <input type="text" pInputText id="code" formControlName="code" placeholder="Ex: P-123" class="w-full" />
                        <small class="text-red-500 block mt-1" *ngIf="form.get('code')?.invalid && (form.get('code')?.dirty || form.get('code')?.touched)">
                            Obrigatório.
                        </small>
                    </div>

                    <div class="col-span-12 md:col-span-8">
                        <label for="name" class="font-bold block mb-2">Nome da Peça</label>
                        <input type="text" pInputText id="name" formControlName="name" placeholder="Ex: Pastilha de Freio" class="w-full" />
                        <small class="text-red-500 block mt-1" *ngIf="form.get('name')?.invalid && (form.get('name')?.dirty || form.get('name')?.touched)">
                            Nome é obrigatório.
                        </small>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="brand" class="font-bold block mb-2">Marca / Fabricante</label>
                        <input type="text" pInputText id="brand" formControlName="brand" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="category" class="font-bold block mb-2">Categoria</label>
                        <p-select [options]="categories" formControlName="category" optionLabel="label" optionValue="value" 
                            placeholder="Selecione..." styleClass="w-full"></p-select>
                        <small class="text-red-500 block mt-1" *ngIf="form.get('category')?.invalid && (form.get('category')?.dirty || form.get('category')?.touched)">
                            Obrigatório.
                        </small>
                    </div>

                    <div class="col-span-12">
                        <label for="description" class="font-bold block mb-2">Descrição Detalhada</label>
                        <input type="text" pInputText id="description" formControlName="description" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="costPrice" class="font-bold block mb-2">Preço de Custo</label>
                        <p-inputNumber id="costPrice" formControlName="costPrice" mode="currency" currency="BRL" locale="pt-BR" [min]="0" styleClass="w-full" [inputStyleClass]="'w-full min-w-0'"></p-inputNumber>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="salePrice" class="font-bold block mb-2">Preço de Venda</label>
                        <p-inputNumber id="salePrice" formControlName="salePrice" mode="currency" currency="BRL" locale="pt-BR" [min]="0" styleClass="w-full" [inputStyleClass]="'w-full min-w-0'"></p-inputNumber>
                        <small class="text-red-500 block mt-1" *ngIf="form.get('salePrice')?.invalid && (form.get('salePrice')?.dirty || form.get('salePrice')?.touched)">
                            Obrigatório.
                        </small>
                    </div>

                    <div class="col-span-12 md:col-span-4">
                        <label for="stockQuantity" class="font-bold block mb-2">Estoque Inicial</label>
                        <p-inputNumber id="stockQuantity" formControlName="stockQuantity" [min]="0" styleClass="w-full" [inputStyleClass]="'w-full min-w-0'"></p-inputNumber>
                    </div>

                    <div class="col-span-12 md:col-span-4">
                        <label for="minStockLevel" class="font-bold block mb-2">Estoque Mínimo</label>
                        <p-inputNumber id="minStockLevel" formControlName="minStockLevel" [min]="0" styleClass="w-full" [inputStyleClass]="'w-full min-w-0'"></p-inputNumber>
                    </div>

                    <div class="col-span-12 md:col-span-4">
                        <label for="location" class="font-bold block mb-2">Localização</label>
                        <input type="text" pInputText id="location" formControlName="location" placeholder="Ex: Prateleira A1" class="w-full" />
                    </div>
                </form>
            </ng-template>

            <ng-template pTemplate="footer">
                <p-button label="Cancelar" icon="pi pi-times" [text]="true" (click)="onClose()"></p-button>
                <p-button label="Salvar" icon="pi pi-check" [loading]="loading()" (click)="onSave()" [disabled]="form.invalid"></p-button>
            </ng-template>
        </p-dialog>
    `
})
export class PartFormComponent implements OnChanges {
    @Input() visible: boolean = false;
    @Input() part: Part | null = null;
    @Output() onCloseEvent = new EventEmitter<void>();
    @Output() onSaveEvent = new EventEmitter<void>();

    fb = inject(FormBuilder);
    partInventoryService = inject(PartInventoryService);
    messageService = inject(MessageService);

    form: FormGroup;
    loading = signal(false);

    categories = [
        { label: 'Filtro', value: 'FILTRO' },
        { label: 'Freio', value: 'FREIO' },
        { label: 'Suspensão', value: 'SUSPENSAO' },
        { label: 'Motor', value: 'MOTOR' },
        { label: 'Elétrica', value: 'ELETRICA' },
        { label: 'Câmbio', value: 'CAMBIO' },
        { label: 'Arrefecimento', value: 'ARREFECIMENTO' },
        { label: 'Combustível', value: 'COMBUSTIVEL' },
        { label: 'Lataria', value: 'LATARIA' },
        { label: 'Outros', value: 'OUTROS' }
    ];

    constructor() {
        this.form = this.fb.group({
            code: ['', [Validators.required]],
            name: ['', [Validators.required]],
            description: [''],
            brand: ['', [Validators.required]],
            category: [null, [Validators.required]],
            costPrice: [0, [Validators.required, Validators.min(0)]],
            salePrice: [0, [Validators.required, Validators.min(0.01)]],
            stockQuantity: [0, [Validators.required, Validators.min(0)]],
            minStockLevel: [5, [Validators.required, Validators.min(0)]],
            location: ['']
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['part'] && this.part) {
            this.form.patchValue(this.part);
        } else if (changes['visible'] && this.visible && !this.part) {
            this.form.reset({ stockQuantity: 0, minStockLevel: 5, costPrice: 0, salePrice: 0 });
        }
    }

    onClose() {
        this.onCloseEvent.emit();
    }

    onSave() {
        if (this.form.invalid) return;

        this.loading.set(true);
        const request: PartRequest = this.form.value;

        const action = this.part
            ? this.partInventoryService.update(this.part.id, request)
            : this.partInventoryService.create(request);

        action.subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Peça ${this.part ? 'atualizada' : 'criada'} com sucesso.` });
                this.loading.set(false);
                this.onSaveEvent.emit();
                this.onClose();
            },
            error: (err) => {
                const msg = err.error?.message || 'Erro ao salvar peça.';
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: msg });
                this.loading.set(false);
            }
        });
    }
}
