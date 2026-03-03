import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { UserFormComponent } from './user-form.component';
import { UserService } from '../../core/services/user.service';
import { User, PageResponse } from '../../core/models/business.models';

@Component({
    selector: 'app-user-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        TableModule,
        ButtonModule,
        InputTextModule,
        TagModule,
        ToastModule,
        UserFormComponent
    ],
    providers: [MessageService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card p-6 bg-surface-0 border border-surface rounded-2xl shadow-sm app-dark:bg-surface-900">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <h1 class="text-2xl font-bold">Gestão de Usuários</h1>
                        <p-button label="Novo Usuário" icon="pi pi-user-plus" severity="primary" styleClass="rounded-xl" (click)="onAddUser()"></p-button>
                    </div>

                    <p-table [value]="users()" [lazy]="true" (onLazyLoad)="loadUsers($event)"
                        [paginator]="true" [rows]="10" [totalRecords]="totalRecords()" [loading]="loading()"
                        [rowsPerPageOptions]="[5, 10, 20]" class="p-datatable-sm"
                        responsiveLayout="scroll" [showCurrentPageReport]="true"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} usuários">
                        
                        <ng-template pTemplate="header">
                            <tr>
                                <th pSortableColumn="name" style="min-width: 200px">Nome <p-sortIcon field="name"></p-sortIcon></th>
                                <th pSortableColumn="username">Usuário <p-sortIcon field="username"></p-sortIcon></th>
                                <th>E-mail</th>
                                <th class="text-center">Função</th>
                                <th class="text-center">Status</th>
                                <th class="text-center" style="min-width: 120px">Ações</th>
                            </tr>
                        </ng-template>

                        <ng-template pTemplate="body" let-user>
                            <tr [ngClass]="{'opacity-60': !user.active}">
                                <td><span class="font-bold">{{ user.name }}</span></td>
                                <td>{{ user.username }}</td>
                                <td>{{ user.email }}</td>
                                <td class="text-center">
                                    <p-tag [severity]="getRoleSeverity(user.role)" [value]="user.role" [rounded]="true"></p-tag>
                                </td>
                                <td class="text-center">
                                    <p-tag [severity]="user.active ? 'success' : 'danger'" [value]="user.active ? 'Ativo' : 'Inativo'" [rounded]="true"></p-tag>
                                </td>
                                <td class="text-center">
                                    <div class="flex justify-center gap-2">
                                        <p-button icon="pi pi-pencil" [rounded]="true" severity="secondary" (click)="onEditUser(user)"></p-button>
                                        <p-button [icon]="user.active ? 'pi pi-user-minus' : 'pi pi-user-plus'" 
                                            [rounded]="true" [severity]="user.active ? 'danger' : 'success'"
                                            (click)="onToggleActive(user)"></p-button>
                                    </div>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <app-user-form [visible]="displayForm()" [user]="selectedUser()" 
            (onSave)="onFormSave()" (onHide)="onFormHide()"></app-user-form>

        <p-toast></p-toast>
    `
})
export class UserListComponent implements OnInit {
    userService = inject(UserService);
    messageService = inject(MessageService);

    users = signal<User[]>([]);
    totalRecords = signal(0);
    loading = signal(false);

    displayForm = signal(false);
    selectedUser = signal<User | null>(null);

    ngOnInit() { }

    loadUsers(event: TableLazyLoadEvent) {
        this.loading.set(true);
        const page = (event.first || 0) / (event.rows || 10);
        const size = event.rows || 10;

        this.userService.findAll(page, size).subscribe({
            next: (response) => {
                this.users.set(response.content);
                this.totalRecords.set(response.totalElements);
                this.loading.set(false);
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar usuários.' });
                this.loading.set(false);
            }
        });
    }

    onAddUser() {
        this.selectedUser.set(null);
        this.displayForm.set(true);
    }

    onEditUser(user: User) {
        this.selectedUser.set(user);
        this.displayForm.set(true);
    }

    onToggleActive(user: User) {
        this.userService.toggleActive(user.id).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Usuário ${user.active ? 'desativado' : 'ativado'} com sucesso.` });
                this.loadUsers({ first: 0, rows: 10 });
            }
        });
    }

    onFormSave() {
        this.displayForm.set(false);
        this.loadUsers({ first: 0, rows: 10 });
    }

    onFormHide() {
        this.displayForm.set(false);
    }

    getRoleSeverity(role: string): "success" | "info" | "warn" | "danger" | "secondary" | "contrast" | undefined {
        switch (role) {
            case 'ADMIN': return 'danger';
            case 'MANAGER': return 'warn';
            case 'TECHNICIAN': return 'success';
            default: return 'info';
        }
    }
}
