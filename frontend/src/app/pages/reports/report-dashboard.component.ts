import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ReportService } from '../../core/services/report.service';

@Component({
    selector: 'app-report-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        CardModule,
        ButtonModule,
        DatePickerModule,
        SelectButtonModule,
        SelectModule,
        ToastModule
    ],
    providers: [MessageService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card p-8 bg-surface-0 border border-surface rounded-3xl shadow-sm app-dark:bg-surface-900">
                    <div class="flex flex-col gap-2 mb-8">
                        <h1 class="text-3xl font-extrabold text-surface-900 app-dark:text-surface-0 tracking-tight">Centro de Relatórios</h1>
                        <p class="text-surface-500 text-lg">Gere análises detalhadas da sua oficina em segundos.</p>
                    </div>

                    <div class="grid grid-cols-12 gap-8 mt-4">
                        <!-- Left Panel: Configuration -->
                        <div class="col-span-12 lg:col-span-4 flex flex-col gap-6">
                            <div class="p-4 bg-primary-50/50 rounded-2xl border border-primary-100 app-dark:bg-primary-950/10 app-dark:border-primary-900/30">
                                <label class="block font-bold text-primary-700 app-dark:text-primary-400 mb-3 text-sm uppercase tracking-wider">1. Tipo de Relatório</label>
                                <p-select [options]="reportTypes" [(ngModel)]="selectedType" 
                                    placeholder="Selecione o relatório" class="w-full"
                                    scrollHeight="300px"></p-select>
                            </div>

                            <div class="p-4 bg-surface-50 rounded-2xl border border-surface app-dark:bg-surface-800">
                                <label class="block font-bold text-surface-700 app-dark:text-surface-300 mb-3 text-sm uppercase tracking-wider">2. Período de Análise</label>
                                <div class="flex flex-col gap-4">
                                    <div class="field">
                                        <label class="text-xs font-semibold text-surface-500 mb-1 block">Data Inicial</label>
                                        <p-datepicker [(ngModel)]="dateFrom" [showIcon]="true" dateFormat="dd/mm/yy" class="w-full" appendTo="body"></p-datepicker>
                                    </div>
                                    <div class="field">
                                        <label class="text-xs font-semibold text-surface-500 mb-1 block">Data Final</label>
                                        <p-datepicker [(ngModel)]="dateTo" [showIcon]="true" dateFormat="dd/mm/yy" class="w-full" appendTo="body"></p-datepicker>
                                    </div>
                                </div>
                            </div>

                            <div class="p-4 bg-surface-50 rounded-2xl border border-surface app-dark:bg-surface-800">
                                <label class="block font-bold text-surface-700 app-dark:text-surface-300 mb-3 text-sm uppercase tracking-wider">3. Formato de Exportação</label>
                                <p-selectButton [options]="formats" [(ngModel)]="selectedFormat" class="w-full flex"></p-selectButton>
                            </div>

                            <button pButton label="Gerar e Baixar" icon="pi pi-download" 
                                class="h-14 text-lg font-bold rounded-2xl w-full shadow-lg shadow-primary-500/20"
                                [loading]="loading()" (click)="onGenerate()"></button>
                        </div>

                        <!-- Right Panel: Description/Preview -->
                        <div class="col-span-12 lg:col-span-8">
                            <div class="h-full border-2 border-dashed border-surface rounded-3xl flex flex-col items-center justify-center p-12 text-center bg-surface-50/30 app-dark:bg-surface-900/30">
                                <div class="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mb-6 app-dark:bg-primary-900/20">
                                    <i [class]="getReportIcon()" class="text-4xl text-primary-500"></i>
                                </div>
                                <h2 class="text-2xl font-bold mb-3 text-surface-800 app-dark:text-surface-200">
                                    {{ getReportTitle() }}
                                </h2>
                                <p class="text-surface-500 max-w-sm px-6 leading-relaxed">
                                    {{ getReportDescription() }}
                                </p>
                                
                                <div class="mt-8 flex gap-4">
                                    <div class="flex items-center gap-2 text-sm text-surface-600">
                                        <i class="pi pi-check-circle text-green-500"></i>
                                        Integrado ao ERP
                                    </div>
                                    <div class="flex items-center gap-2 text-sm text-surface-600">
                                        <i class="pi pi-check-circle text-green-500"></i>
                                        Dados em Tempo Real
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <p-toast></p-toast>
    `
})
export class ReportDashboardComponent {
    reportService = inject(ReportService);
    messageService = inject(MessageService);

    loading = signal(false);

    reportTypes = [
        { label: 'Relatório de Faturamento', value: 'billing', icon: 'pi pi-chart-line', desc: 'Análise financeira completa com totais por serviços, peças e lucro bruto no período selecionado.' },
        { label: 'Relação de Ordens de Serviço', value: 'service-orders', icon: 'pi pi-file-pdf', desc: 'Lista detalhada de todas as OS emitidas, incluindo status, técnicos responsáveis e valores totais.' },
        { label: 'Serviços Realizados', value: 'services-performed', icon: 'pi pi-wrench', desc: 'Consolidado de serviços executados, facilitando a análise de produtividade da equipe técnica.' },
        { label: 'Consumo de Peças', value: 'parts-used', icon: 'pi pi-box', desc: 'Controle de movimentação de estoque com base no uso em ordens de serviço, ideal para reposição.' }
    ];

    formats = [
        { label: 'PDF', value: 'PDF', icon: 'pi pi-file-pdf' },
        { label: 'Excel (XLSX)', value: 'XLSX', icon: 'pi pi-file-excel' }
    ];

    selectedType = 'billing';
    selectedFormat: 'PDF' | 'XLSX' = 'PDF';
    dateFrom: Date = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    dateTo: Date = new Date();

    onGenerate() {
        if (!this.dateFrom || !this.dateTo) {
            this.messageService.add({ severity: 'warn', summary: 'Atenção', detail: 'Selecione o período para o relatório.' });
            return;
        }

        this.loading.set(true);
        this.reportService.downloadReport(this.selectedType, this.dateFrom, this.dateTo, this.selectedFormat).subscribe({
            next: (blob: Blob) => {
                const filename = `${this.selectedType}_${new Date().getTime()}.${this.selectedFormat.toLowerCase()}`;
                this.reportService.saveFile(blob, filename);
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Relatório gerado com sucesso.' });
                this.loading.set(false);
            },
            error: (err: any) => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao gerar relatório no servidor.' });
                this.loading.set(false);
            }
        });
    }

    getReportTitle() {
        return this.reportTypes.find(t => t.value === this.selectedType)?.label || 'Selecione um Relatório';
    }

    getReportDescription() {
        return this.reportTypes.find(t => t.value === this.selectedType)?.desc || 'Escolha uma das opções ao lado para começar.';
    }

    getReportIcon() {
        return this.reportTypes.find(t => t.value === this.selectedType)?.icon || 'pi pi-chart-bar';
    }
}
