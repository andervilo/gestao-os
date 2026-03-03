import { Component, Input, Output, EventEmitter, inject, signal, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { CustomerService } from '../../core/services/customer.service';
import { Customer, CustomerRequest } from '../../core/models/business.models';

@Component({
    selector: 'app-customer-form',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        DialogModule,
        ButtonModule,
        InputTextModule,
        InputMaskModule,
        SelectModule,
        ToastModule,
        NgxMaskDirective
    ],
    providers: [MessageService, provideNgxMask()],
    template: `
        <p-dialog [(visible)]="visible" [style]="{width: '600px'}" [header]="customer ? 'Editar Cliente' : 'Novo Cliente'" [modal]="true" (onHide)="onClose()">
            <ng-template pTemplate="content">
                <form [formGroup]="form" class="grid grid-cols-12 gap-4 pt-2">
                    <div class="col-span-12">
                        <label for="name" class="font-bold block mb-2 min-w-max">Nome / Razão Social</label>
                        <input type="text" pInputText id="name" formControlName="name" placeholder="Ex: João Silva ou Oficina Ltda" class="w-full" />
                        <small class="text-red-500 block mt-1" *ngIf="form.get('name')?.invalid && (form.get('name')?.dirty || form.get('name')?.touched)">
                            Nome é obrigatório (mín. 3 caracteres).
                        </small>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="personType" class="font-bold block mb-2">Tipo</label>
                        <p-select id="personType" [options]="personTypes" formControlName="personType" placeholder="Selecione" styleClass="w-full"></p-select>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="cpfCnpj" class="font-bold block mb-2">{{ form.get('personType')?.value === 'PF' ? 'CPF' : 'CNPJ' }}</label>
                        <input type="text" pInputText id="cpfCnpj" formControlName="cpfCnpj" [mask]="form.get('personType')?.value === 'PF' ? '000.000.000-00' : '00.000.000/0000-00'" class="w-full" />
                        <small class="text-red-500 block mt-1" *ngIf="form.get('cpfCnpj')?.invalid && (form.get('cpfCnpj')?.dirty || form.get('cpfCnpj')?.touched)">
                            Documento inválido.
                        </small>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="email" class="font-bold block mb-2">E-mail</label>
                        <input type="text" pInputText id="email" formControlName="email" placeholder="email@exemplo.com" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="phone" class="font-bold block mb-2">Telefone</label>
                        <input type="text" pInputText id="phone" formControlName="phone" mask="(00) 00000-0000" class="w-full" />
                    </div>

                    <div class="col-span-12">
                        <label for="address" class="font-bold block mb-2">Endereço (Rua, Nº, Bairro)</label>
                        <input type="text" pInputText id="address" formControlName="address" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="city" class="font-bold block mb-2">Cidade</label>
                        <input type="text" pInputText id="city" formControlName="city" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-3">
                        <label for="state" class="font-bold block mb-2">UF</label>
                        <input type="text" pInputText id="state" formControlName="state" maxlength="2" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-3">
                        <label for="zipCode" class="font-bold block mb-2">CEP</label>
                        <input type="text" pInputText id="zipCode" formControlName="zipCode" mask="00000-000" class="w-full" />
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
export class CustomerFormComponent implements OnChanges {
    @Input() visible: boolean = false;
    @Input() customer: Customer | null = null;
    @Output() onCloseEvent = new EventEmitter<void>();
    @Output() onSaveEvent = new EventEmitter<void>();

    fb = inject(FormBuilder);
    customerService = inject(CustomerService);
    messageService = inject(MessageService);

    form: FormGroup;
    loading = signal(false);

    personTypes = [
        { label: 'Pessoa Física', value: 'PF' },
        { label: 'Pessoa Jurídica', value: 'PJ' }
    ];

    constructor() {
        this.form = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(3)]],
            cpfCnpj: ['', [Validators.required]],
            personType: ['PF', [Validators.required]],
            email: ['', [Validators.email]],
            phone: ['', [Validators.required]],
            address: [''],
            city: [''],
            state: ['', [Validators.maxLength(2)]],
            zipCode: ['']
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['customer'] && this.customer) {
            this.form.patchValue(this.customer);
        } else if (changes['visible'] && this.visible && !this.customer) {
            this.form.reset({ personType: 'PF' });
        }
    }

    onClose() {
        this.onCloseEvent.emit();
    }

    onSave() {
        if (this.form.invalid) return;

        this.loading.set(true);
        const request: CustomerRequest = this.form.value;

        const action = this.customer
            ? this.customerService.update(this.customer.id, request)
            : this.customerService.create(request);

        action.subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Cliente ${this.customer ? 'atualizado' : 'criado'} com sucesso.` });
                this.loading.set(false);
                this.onSaveEvent.emit();
                this.onClose();
            },
            error: (err) => {
                const msg = err.error?.message || 'Erro ao salvar cliente.';
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: msg });
                this.loading.set(false);
            }
        });
    }
}
