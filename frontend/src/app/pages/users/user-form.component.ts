import { Component, Input, Output, EventEmitter, inject, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { PasswordModule } from 'primeng/password';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { UserService } from '../../core/services/user.service';
import { User, UserRequest } from '../../core/models/business.models';

@Component({
    selector: 'app-user-form',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        DialogModule,
        ButtonModule,
        InputTextModule,
        SelectModule,
        PasswordModule,
        ToastModule
    ],
    template: `
        <p-dialog [(visible)]="visible" [header]="user ? 'Editar Usuário' : 'Novo Usuário'" 
            [modal]="true" [style]="{width: '450px'}" (onHide)="onHide.emit()">
            <form [formGroup]="userForm" (ngSubmit)="onSubmit()" class="flex flex-col gap-4 mt-2">
                <div>
                    <label for="name" class="font-bold block mb-2">Nome Completo</label>
                    <input type="text" pInputText id="name" formControlName="name" placeholder="Ex: João Silva" class="w-full" />
                    <small class="text-red-500 block mt-1" *ngIf="userForm.get('name')?.invalid && userForm.get('name')?.touched">Nome é obrigatório</small>
                </div>

                <div>
                    <label for="username" class="font-bold block mb-2">Nome de Usuário (Login)</label>
                    <input type="text" pInputText id="username" formControlName="username" placeholder="Ex: joaosilva" class="w-full" />
                </div>

                <div>
                    <label for="email" class="font-bold block mb-2">E-mail</label>
                    <input type="email" pInputText id="email" formControlName="email" placeholder="joao@oficina.com" class="w-full" />
                </div>

                <div>
                    <label for="role" class="font-bold block mb-2">Função / Perfil</label>
                    <p-select [options]="roles" formControlName="role" placeholder="Selecione a função" styleClass="w-full"></p-select>
                </div>

                <div *ngIf="!user">
                    <label for="password" class="font-bold block mb-2">Senha Inicial</label>
                    <p-password id="password" formControlName="password" [feedback]="false" [toggleMask]="true" styleClass="w-full" [inputStyleClass]="'w-full'"></p-password>
                    <small class="text-red-500 block mt-1" *ngIf="userForm.get('password')?.invalid && userForm.get('password')?.touched">Senha é obrigatória para novos usuários</small>
                </div>
            </form>

            <ng-template pTemplate="footer">
                <button pButton label="Cancelar" icon="pi pi-times" class="p-button-text" (click)="onHide.emit()"></button>
                <button pButton label="Salvar" icon="pi pi-check" class="p-button-primary" 
                    [disabled]="userForm.invalid" (click)="onSubmit()"></button>
            </ng-template>
        </p-dialog>
    `
})
export class UserFormComponent implements OnChanges {
    fb = inject(FormBuilder);
    userService = inject(UserService);
    messageService = inject(MessageService);

    @Input() visible = false;
    @Input() user: User | null = null;
    @Output() onSave = new EventEmitter<void>();
    @Output() onHide = new EventEmitter<void>();

    userForm: FormGroup;
    roles = [
        { label: 'Administrador', value: 'ADMIN' },
        { label: 'Gerente', value: 'MANAGER' },
        { label: 'Técnico', value: 'TECHNICIAN' }
    ];

    constructor() {
        this.userForm = this.fb.group({
            name: ['', Validators.required],
            username: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            role: ['TECHNICIAN', Validators.required],
            password: ['']
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['user'] && this.user) {
            this.userForm.patchValue({
                name: this.user.name,
                username: this.user.username,
                email: this.user.email,
                role: this.user.role,
                password: ''
            });
            this.userForm.get('password')?.clearValidators();
        } else if (changes['user'] && !this.user) {
            this.userForm.reset({ role: 'TECHNICIAN' });
            this.userForm.get('password')?.setValidators(Validators.required);
        }
        this.userForm.get('password')?.updateValueAndValidity();
    }

    onSubmit() {
        if (this.userForm.invalid) return;

        const request: UserRequest = this.userForm.value;
        const obs = this.user ? this.userService.update(this.user.id, request) : this.userService.create(request);

        obs.subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Usuário salvo com sucesso.' });
                this.onSave.emit();
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao salvar usuário.' });
            }
        });
    }
}
