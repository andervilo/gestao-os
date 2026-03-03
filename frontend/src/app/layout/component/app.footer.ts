import { Component } from '@angular/core';

@Component({
    selector: 'app-footer',
    standalone: true,
    template: `
        <div class="layout-footer flex items-center justify-between border-t border-surface p-8 text-surface-500 app-dark:text-surface-400">
            <span class="font-medium uppercase">Gestão OS</span>
            <span>&copy; 2026 Oficina Mecânica Profissional</span>
        </div>
    `
})
export class AppFooter { }
