import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { VehicleService } from '../../core/services/vehicle.service';
import { ServiceOrderService } from '../../core/services/service-order.service';
import { Vehicle } from '../../core/models/business.models';

@Component({
    selector: 'app-service-order-create',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        CardModule,
        ButtonModule,
        InputTextModule,
        TagModule,
        ToastModule
    ],
    providers: [MessageService],
    template: `
        <div class="flex justify-center items-center min-h-[60vh]">
            <p-card header="Nova Ordem de Serviço" subheader="Identifique o veículo do cliente" [style]="{width: '500px'}" class="shadow-xl rounded-2xl">
                <form [formGroup]="searchForm" (ngSubmit)="onSearch()" class="flex flex-col gap-6 pt-4">
                    <div class="field">
                        <label for="plate" class="text-lg font-bold">Placa do Veículo</label>
                        <div class="p-inputgroup mt-2">
                            <span class="p-inputgroup-addon bg-primary-500 text-white border-primary-500">
                                <i class="pi pi-car"></i>
                            </span>
                            <input type="text" pInputText id="plate" formControlName="plate" placeholder="ABC1D23" 
                                class="uppercase text-xl font-bold tracking-widest text-center h-14" maxlength="7" />
                        </div>
                        <small class="text-surface-500 block mt-2">Informe a placa (Padrão Antigo ou Mercosul)</small>
                    </div>

                    <div class="flex flex-col gap-3">
                        <button pButton type="submit" label="Localizar Veículo" icon="pi pi-search" [loading]="loading()" 
                            class="h-14 text-lg font-bold rounded-xl w-full"></button>
                        <button pButton type="button" label="Voltar" icon="pi pi-arrow-left" [text]="true" 
                            class="w-full" (click)="onCancel()"></button>
                    </div>
                </form>

                <div *ngIf="vehicle()" class="mt-8 p-4 bg-primary-50 border border-primary-100 rounded-xl app-dark:bg-primary-950/20 app-dark:border-primary-900">
                    <div class="flex justify-between items-start">
                        <div>
                            <div class="text-xs text-primary-600 font-bold uppercase tracking-wider mb-1">Veículo Encontrado</div>
                            <h3 class="text-xl font-bold text-surface-900 app-dark:text-surface-0">{{ vehicle()?.brand }} {{ vehicle()?.model }}</h3>
                            <p class="text-surface-600">{{ vehicle()?.customerName }}</p>
                        </div>
                        <p-tag [value]="vehicle()?.licensePlate" severity="info" class="text-lg"></p-tag>
                    </div>
                    <button pButton label="Confirmar e Iniciar OS" icon="pi pi-check" class="p-button-success w-full mt-6 h-12 rounded-lg" (click)="onStartOS()"></button>
                </div>
            </p-card>
        </div>
        <p-toast></p-toast>
    `
})
export class ServiceOrderCreateComponent {
    fb = inject(FormBuilder);
    vehicleService = inject(VehicleService);
    osService = inject(ServiceOrderService);
    messageService = inject(MessageService);
    router = inject(Router);

    searchForm: FormGroup;
    loading = signal(false);
    vehicle = signal<Vehicle | null>(null);

    constructor() {
        this.searchForm = this.fb.group({
            plate: ['', [Validators.required, Validators.pattern(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/i)]]
        });
    }

    onSearch() {
        if (this.searchForm.invalid) return;

        this.loading.set(true);
        this.vehicle.set(null);
        const plate = this.searchForm.get('plate')?.value.toUpperCase();

        this.vehicleService.findByPlate(plate).subscribe({
            next: (v) => {
                this.vehicle.set(v);
                this.loading.set(false);
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'warn',
                    summary: 'Não Encontrado',
                    detail: 'Veículo não localizado. Verifique a placa ou cadastre o veículo.'
                });
                this.loading.set(false);
            }
        });
    }

    onStartOS() {
        const v = this.vehicle();
        if (!v) return;

        this.loading.set(true);
        this.osService.create({
            customerId: v.customerId,
            vehicleId: v.id,
            customerComplaint: 'Abertura de OS',
            notes: 'Criado via Nova OS'
        }).subscribe({
            next: (os) => {
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Ordem de Serviço iniciada.' });
                this.router.navigate(['/service-orders', os.id]);
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao iniciar OS.' });
                this.loading.set(false);
            }
        });
    }

    onCancel() {
        this.router.navigate(['/service-orders']);
    }
}
