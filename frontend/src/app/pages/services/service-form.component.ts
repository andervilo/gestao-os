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
import { ServiceCatalogService } from '../../core/services/service-catalog.service';
import { Service, ServiceRequest } from '../../core/models/business.models';

@Component({
    selector: 'app-service-form',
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
        <p-dialog [(visible)]="visible" [style]="{width: '500px'}" [header]="service ? 'Editar Serviço' : 'Novo Serviço'" [modal]="true" (onHide)="onClose()">
            <ng-template pTemplate="content">
                <form [formGroup]="form" class="flex flex-col gap-4 pt-2">
                    <div>
                        <label for="code" class="font-bold block mb-2">Código do Serviço</label>
                        <input type="text" pInputText id="code" formControlName="code" placeholder="Ex: SERV-001" class="w-full" maxlength="20" />
                        <small class="text-red-500 block mt-1" *ngIf="form.get('code')?.invalid && (form.get('code')?.dirty || form.get('code')?.touched)">
                            Código é obrigatório (máx 20 caracteres).
                        </small>
                    </div>

                    <div>
                        <label for="name" class="font-bold block mb-2">Nome do Serviço</label>
                        <input type="text" pInputText id="name" formControlName="name" placeholder="Ex: Troca de Óleo" class="w-full" maxlength="150" />
                        <small class="text-red-500 block mt-1" *ngIf="form.get('name')?.invalid && (form.get('name')?.dirty || form.get('name')?.touched)">
                            Nome é obrigatório.
                        </small>
                    </div>

                    <div>
                        <label for="category" class="font-bold block mb-2">Categoria</label>
                        <p-select [options]="categories" formControlName="category" placeholder="Selecione..." styleClass="w-full" appendTo="body"></p-select>
                        <small class="text-red-500 block mt-1" *ngIf="form.get('category')?.invalid && (form.get('category')?.dirty || form.get('category')?.touched)">
                            Categoria é obrigatória.
                        </small>
                    </div>

                    <div>
                        <label for="description" class="font-bold block mb-2">Descrição (Opcional)</label>
                        <input type="text" pInputText id="description" formControlName="description" placeholder="Ex: Procedimento detalhado" class="w-full" maxlength="500" />
                    </div>

                    <div class="grid grid-cols-12 gap-4">
                        <div class="col-span-12 md:col-span-6">
                            <label for="price" class="font-bold block mb-2">Preço Padrão (R$)</label>
                            <p-inputNumber id="price" formControlName="price" mode="currency" currency="BRL" locale="pt-BR" [min]="0" styleClass="w-full"></p-inputNumber>
                            <small class="text-red-500 block mt-1" *ngIf="form.get('price')?.invalid && (form.get('price')?.dirty || form.get('price')?.touched)">
                                Preço é obrigatório.
                            </small>
                        </div>
                        <div class="col-span-12 md:col-span-6">
                            <label for="estimatedMinutes" class="font-bold block mb-2">Tempo Est. (Mins)</label>
                            <p-inputNumber id="estimatedMinutes" formControlName="estimatedMinutes" [min]="1" styleClass="w-full"></p-inputNumber>
                            <small class="text-red-500 block mt-1" *ngIf="form.get('estimatedMinutes')?.invalid && (form.get('estimatedMinutes')?.dirty || form.get('estimatedMinutes')?.touched)">
                                Tempo é obrigatório.
                            </small>
                        </div>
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
export class ServiceFormComponent implements OnChanges {
    @Input() visible: boolean = false;
    @Input() service: Service | null = null;
    @Output() onCloseEvent = new EventEmitter<void>();
    @Output() onSaveEvent = new EventEmitter<void>();

    fb = inject(FormBuilder);
    serviceCatalogService = inject(ServiceCatalogService);
    messageService = inject(MessageService);

    form: FormGroup;
    loading = signal(false);

    categories = [
        { label: 'Manutenção', value: 'MANUTENCAO' },
        { label: 'Reparo', value: 'REPARO' },
        { label: 'Inspeção', value: 'INSPECAO' },
        { label: 'Elétrica', value: 'ELETRICA' },
        { label: 'Suspensão', value: 'SUSPENSAO' },
        { label: 'Freios', value: 'FREIOS' },
        { label: 'Motor', value: 'MOTOR' },
        { label: 'Câmbio', value: 'CAMBIO' },
        { label: 'Ar Condicionado', value: 'AR_CONDICIONADO' },
        { label: 'Outros', value: 'OUTROS' }
    ];

    constructor() {
        this.form = this.fb.group({
            code: ['', [Validators.required, Validators.maxLength(20)]],
            name: ['', [Validators.required, Validators.maxLength(150)]],
            description: ['', [Validators.maxLength(500)]],
            category: [null, [Validators.required]],
            price: [0, [Validators.required, Validators.min(0.00)]],
            estimatedMinutes: [30, [Validators.required, Validators.min(1)]]
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['service'] && this.service) {
            let catValue = this.service.category;
            this.form.patchValue({ ...this.service, category: catValue });
        } else if (changes['visible'] && this.visible && !this.service) {
            this.form.reset({ price: 0, estimatedMinutes: 30, category: 'OUTROS' });
        }
    }

    onClose() {
        this.onCloseEvent.emit();
    }

    onSave() {
        if (this.form.invalid) return;

        this.loading.set(true);
        const request: ServiceRequest = this.form.value;

        const action = this.service
            ? this.serviceCatalogService.update(this.service.id, request)
            : this.serviceCatalogService.create(request);

        action.subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Serviço ${this.service ? 'atualizado' : 'criado'} com sucesso.` });
                this.loading.set(false);
                this.onSaveEvent.emit();
                this.onClose();
            },
            error: (err) => {
                const msg = err.error?.message || 'Erro ao salvar serviço.';
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: msg });
                this.loading.set(false);
            }
        });
    }
}
