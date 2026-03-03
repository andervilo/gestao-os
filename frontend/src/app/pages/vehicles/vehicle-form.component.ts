import { Component, Input, Output, EventEmitter, inject, signal, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { AutoCompleteModule, AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { VehicleService } from '../../core/services/vehicle.service';
import { CustomerService } from '../../core/services/customer.service';
import { Customer, Vehicle, VehicleRequest } from '../../core/models/business.models';

@Component({
    selector: 'app-vehicle-form',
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
        AutoCompleteModule,
        ToastModule
    ],
    providers: [MessageService],
    template: `
        <p-dialog [(visible)]="visible" [style]="{width: '650px'}" [header]="vehicle ? 'Editar Veículo' : 'Novo Veículo'" [modal]="true" (onHide)="onClose()">
            <ng-template pTemplate="content">
                <form [formGroup]="form" class="grid grid-cols-12 gap-4 pt-2">
                    <!-- Customer Selection -->
                    <div class="col-span-12">
                        <label for="customer" class="font-bold block mb-2">Proprietário (Cliente)</label>
                        <p-autoComplete formControlName="customer" [suggestions]="filteredCustomers" 
                            (completeMethod)="filterCustomers($event)" field="name" 
                            [forceSelection]="true" placeholder="Busque por nome do cliente..."
                            [dropdown]="true" appendTo="body" styleClass="w-full" [inputStyleClass]="'w-full'">
                            <ng-template let-customer pTemplate="item">
                                <div class="flex flex-col">
                                    <span class="font-bold">{{ customer.name }}</span>
                                    <span class="text-xs text-surface-500">{{ customer.cpfCnpj }}</span>
                                </div>
                            </ng-template>
                        </p-autoComplete>
                        <small class="text-red-500 block mt-1" *ngIf="form.get('customer')?.invalid && (form.get('customer')?.dirty || form.get('customer')?.touched)">
                            O proprietário é obrigatório.
                        </small>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="licensePlate" class="font-bold block mb-2">Placa</label>
                        <input type="text" pInputText id="licensePlate" formControlName="licensePlate" placeholder="ABC1D23" class="uppercase w-full" />
                        <small class="text-red-500 block mt-1" *ngIf="form.get('licensePlate')?.invalid && (form.get('licensePlate')?.dirty || form.get('licensePlate')?.touched)">
                            Placa obrigatória (Ex: AAA0A00 ou AAA0000).
                        </small>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="brand" class="font-bold block mb-2">Marca</label>
                        <input type="text" pInputText id="brand" formControlName="brand" placeholder="Ex: Toyota" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="model" class="font-bold block mb-2">Modelo</label>
                        <input type="text" pInputText id="model" formControlName="model" placeholder="Ex: Corolla" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="color" class="font-bold block mb-2">Cor</label>
                        <input type="text" pInputText id="color" formControlName="color" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="year" class="font-bold block mb-2">Ano</label>
                        <p-inputNumber id="year" formControlName="year" [useGrouping]="false" placeholder="YYYY" styleClass="w-full" [inputStyleClass]="'w-full min-w-0'"></p-inputNumber>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="fuelType" class="font-bold block mb-2">Combustível</label>
                        <p-select id="fuelType" [options]="fuelTypes" formControlName="fuelType" placeholder="Selecione" styleClass="w-full"></p-select>
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="chassisNumber" class="font-bold block mb-2">Chassi (Opcional)</label>
                        <input type="text" pInputText id="chassisNumber" formControlName="chassisNumber" class="w-full" />
                    </div>

                    <div class="col-span-12 md:col-span-6">
                        <label for="currentMileage" class="font-bold block mb-2">Quilometragem</label>
                        <p-inputNumber id="currentMileage" formControlName="currentMileage" suffix=" km" styleClass="w-full" [inputStyleClass]="'w-full min-w-0'"></p-inputNumber>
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
export class VehicleFormComponent implements OnChanges {
    @Input() visible: boolean = false;
    @Input() vehicle: Vehicle | null = null;
    @Output() onCloseEvent = new EventEmitter<void>();
    @Output() onSaveEvent = new EventEmitter<void>();

    fb = inject(FormBuilder);
    vehicleService = inject(VehicleService);
    customerService = inject(CustomerService);
    messageService = inject(MessageService);

    form: FormGroup;
    loading = signal(false);
    filteredCustomers: Customer[] = [];

    fuelTypes = [
        { label: 'Flex', value: 'FLEX' },
        { label: 'Gasolina', value: 'GASOLINE' },
        { label: 'Etanol', value: 'ETHANOL' },
        { label: 'Diesel', value: 'DIESEL' },
        { label: 'Elétrico', value: 'ELECTRIC' },
        { label: 'Híbrido', value: 'HYBRID' }
    ];

    constructor() {
        this.form = this.fb.group({
            customer: [null, [Validators.required]],
            licensePlate: ['', [Validators.required, Validators.pattern(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/i)]],
            brand: ['', [Validators.required]],
            model: ['', [Validators.required]],
            year: [new Date().getFullYear(), [Validators.required, Validators.min(1900), Validators.max(new Date().getFullYear() + 1)]],
            color: ['', [Validators.required]],
            fuelType: ['FLEX', [Validators.required]],
            chassisNumber: [''],
            currentMileage: [0, [Validators.required, Validators.min(0)]]
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['vehicle'] && this.vehicle) {
            // How to handle customer? If vehicle has customerId, we need to load it or just show ID.
            // Simplified: we'll set the customer as an object if possible.
            // In a real app, findById(customerId) would be called.
            this.form.patchValue({
                ...this.vehicle,
                customer: { id: this.vehicle.customerId, name: 'Cargando...' } // Placeholder
            });

            this.customerService.findById(this.vehicle.customerId).subscribe(c => {
                this.form.patchValue({ customer: c });
            });
        } else if (changes['visible'] && this.visible && !this.vehicle) {
            this.form.reset({ year: new Date().getFullYear(), fuelType: 'FLEX', currentMileage: 0 });
        }
    }

    filterCustomers(event: AutoCompleteCompleteEvent) {
        this.customerService.findAll(0, 10, { name: event.query }).subscribe(res => {
            this.filteredCustomers = res.content;
        });
    }

    onClose() {
        this.onCloseEvent.emit();
    }

    onSave() {
        if (this.form.invalid) return;

        this.loading.set(true);
        const formVal = this.form.value;
        const request: VehicleRequest = {
            ...formVal,
            customerId: formVal.customer.id,
            fuelType: formVal.fuelType
        };

        const action = this.vehicle
            ? this.vehicleService.update(this.vehicle.id, request)
            : this.vehicleService.create(request);

        action.subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Veículo ${this.vehicle ? 'atualizado' : 'criado'} com sucesso.` });
                this.loading.set(false);
                this.onSaveEvent.emit();
                this.onClose();
            },
            error: (err) => {
                const msg = err.error?.message || 'Erro ao salvar veículo.';
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: msg });
                this.loading.set(false);
            }
        });
    }
}
