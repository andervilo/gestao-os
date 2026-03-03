import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-stats-card',
    standalone: true,
    imports: [CommonModule],
    template: `
        <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm flex items-center justify-between app-dark:bg-surface-900 h-full">
            <div>
                <span class="block text-surface-500 font-medium mb-3 app-dark:text-surface-400">{{ title }}</span>
                <div class="text-surface-900 font-bold text-3xl app-dark:text-surface-0">{{ value }}</div>
                <div class="mt-2" *ngIf="label">
                    <span [class]="labelClass" class="font-bold mr-2">{{ label }}</span>
                    <span class="text-surface-500 app-dark:text-surface-400 text-sm">{{ sublabel }}</span>
                </div>
            </div>
            <div class="flex items-center justify-center rounded-xl h-12 w-12" [ngClass]="iconBg">
                <i [class]="icon" [ngClass]="iconColor" class="text-2xl"></i>
            </div>
        </div>
    `
})
export class StatsCardComponent {
    @Input() title: string = '';
    @Input() value: string | number = '';
    @Input() icon: string = '';
    @Input() iconColor: string = 'text-primary-500';
    @Input() iconBg: string = 'bg-primary-50 dark:bg-primary-500/10';
    @Input() label: string = '';
    @Input() sublabel: string = '';
    @Input() labelClass: string = 'text-green-500';
}
