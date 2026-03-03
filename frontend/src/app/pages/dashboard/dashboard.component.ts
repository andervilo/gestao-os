import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardSummary } from '../../core/models/dashboard.models';
import { StatsCardComponent } from './components/stats-card.component';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, ChartModule, TableModule, ButtonModule, StatsCardComponent],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <!-- Stats Widgets -->
            <div class="col-span-12 md:col-span-6 lg:col-span-3">
                <app-stats-card title="OS Abertas" [value]="summary().openOrders" icon="pi pi-file" iconBg="bg-blue-100 dark:bg-blue-500/10" iconColor="text-blue-500" label="Hoje" [sublabel]="summary().todayOrders + ' novas'"></app-stats-card>
            </div>
            <div class="col-span-12 md:col-span-6 lg:col-span-3">
                <app-stats-card title="Em Execução" [value]="summary().inProgressOrders" icon="pi pi-wrench" iconBg="bg-orange-100 dark:bg-orange-500/10" iconColor="text-orange-500" label="Mês" [sublabel]="summary().monthOrders + ' total'"></app-stats-card>
            </div>
            <div class="col-span-12 md:col-span-6 lg:col-span-3">
                <app-stats-card title="Faturamento Mensal" [value]="'R$ ' + summary().monthRevenue.toLocaleString('pt-BR', {minimumFractionDigits: 2})" icon="pi pi-dollar" iconBg="bg-green-100 dark:bg-green-500/10" iconColor="text-green-500" label="+12%" sublabel="que o mês passado"></app-stats-card>
            </div>
            <div class="col-span-12 md:col-span-6 lg:col-span-3">
                <app-stats-card title="Peças Baixo Estoque" [value]="summary().lowStockPartsCount" icon="pi pi-box" iconBg="bg-red-100 dark:bg-red-500/10" iconColor="text-red-500" label="Crítico" sublabel="itens precisando reposição" labelClass="text-red-500"></app-stats-card>
            </div>

            <!-- Chart and Recent Orders -->
            <div class="col-span-12 xl:col-span-8">
                <div class="card p-8 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900 h-full">
                    <h5 class="text-xl font-bold mb-6">Visão Geral de Vendas</h5>
                    <p-chart type="line" [data]="chartData" [options]="chartOptions" height="350px"></p-chart>
                </div>
            </div>

            <div class="col-span-12 xl:col-span-4">
                <div class="card p-8 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900 h-full">
                    <div class="flex items-center justify-between mb-6">
                        <h5 class="text-xl font-bold">Ordens Recentes</h5>
                        <button pButton icon="pi pi-ellipsis-v" class="p-button-text p-button-secondary p-button-rounded"></button>
                    </div>
                    <ul class="list-none p-0 m-0">
                        <li *ngFor="let order of summary().recentOrders" class="flex items-center justify-between py-4 border-b border-surface last:border-0">
                            <div class="flex items-center gap-3">
                                <div class="rounded-full h-10 w-10 flex items-center justify-center bg-primary-100 text-primary-700 app-dark:bg-primary-500/10 app-dark:text-primary-300">
                                    <i class="pi pi-file"></i>
                                </div>
                                <div>
                                    <span class="block font-bold text-surface-900 app-dark:text-surface-0">{{ order.orderNumber }}</span>
                                    <span class="text-sm text-surface-500 app-dark:text-surface-400">{{ order.customerName }}</span>
                                </div>
                            </div>
                            <span [class]="getStatusClass(order.status)" class="px-2 py-1 rounded-lg text-xs font-bold uppercase">{{ order.status }}</span>
                        </li>
                        <li *ngIf="summary().recentOrders.length === 0" class="text-center py-8 text-surface-500">
                            Nenhuma ordem recente encontrada.
                        </li>
                    </ul>
                    <p-button label="Ver Todas" class="w-full mt-6" [outlined]="true"></p-button>
                </div>
            </div>
        </div>
    `
})
export class DashboardComponent implements OnInit {
    dashboardService = inject(DashboardService);
    summary = signal<DashboardSummary>({
        openOrders: 0,
        inProgressOrders: 0,
        completedOrders: 0,
        deliveredOrders: 0,
        todayOrders: 0,
        monthOrders: 0,
        monthRevenue: 0,
        lowStockPartsCount: 0,
        recentOrders: []
    });

    chartData: any;
    chartOptions: any;

    ngOnInit() {
        this.loadSummary();
        this.initCharts();
    }

    loadSummary() {
        this.dashboardService.getSummary().subscribe({
            next: (data) => this.summary.set(data),
            error: (err) => console.error('Erro ao buscar dados do dashboard', err)
        });
    }

    initCharts() {
        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color');
        const textColorSecondary = documentStyle.getPropertyValue('--text-muted-color');
        const surfaceBorder = documentStyle.getPropertyValue('--border-surface');

        this.chartData = {
            labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'],
            datasets: [
                {
                    label: 'Faturamento',
                    data: [65, 59, 80, 81, 56, 55, 40],
                    fill: false,
                    backgroundColor: documentStyle.getPropertyValue('--p-primary-500'),
                    borderColor: documentStyle.getPropertyValue('--p-primary-500'),
                    tension: 0.4
                },
                {
                    label: 'Produtividade',
                    data: [28, 48, 40, 19, 86, 27, 90],
                    fill: false,
                    backgroundColor: documentStyle.getPropertyValue('--p-orange-500'),
                    borderColor: documentStyle.getPropertyValue('--p-orange-500'),
                    tension: 0.4
                }
            ]
        };

        this.chartOptions = {
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder,
                        drawBorder: false
                    }
                },
                y: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder,
                        drawBorder: false
                    }
                }
            }
        };
    }

    getStatusClass(status: string) {
        switch (status) {
            case 'OPEN': return 'bg-blue-100 text-blue-700 app-dark:bg-blue-500/10 app-dark:text-blue-300';
            case 'IN_PROGRESS': return 'bg-orange-100 text-orange-700 app-dark:bg-orange-500/10 app-dark:text-orange-300';
            case 'COMPLETED': return 'bg-green-100 text-green-700 app-dark:bg-green-500/10 app-dark:text-green-300';
            default: return 'bg-surface-100 text-surface-700 app-dark:bg-surface-800 app-dark:text-surface-400';
        }
    }
}
