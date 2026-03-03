import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, InputTextModule, ButtonModule, CheckboxModule, FormsModule, MessageModule],
    template: `
        <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-6 py-12">
            <!-- Animated Background Gradients -->
            <div class="absolute inset-0 z-0">
                <div class="absolute top-[-10%] left-[-10%] h-[60%] w-[60%] animate-pulse rounded-full bg-emerald-500/20 blur-[120px]"></div>
                <div class="absolute bottom-[-10%] right-[-10%] h-[60%] w-[60%] animate-pulse delay-1000 rounded-full bg-blue-500/20 blur-[120px]"></div>
            </div>

            <!-- Login Container -->
            <div class="relative z-10 w-full max-w-[400px]">
                <!-- Header -->
                <div class="mb-10 text-center">
                    <div class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30">
                        <svg width="40" height="40" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M17.5 0L35 17.5L17.5 35L0 17.5L17.5 0Z" fill="white"/>
                        </svg>
                    </div>
                    <h1 class="text-4xl font-extrabold tracking-tight text-white">GESTÃO OS</h1>
                    <p class="mt-3 text-slate-400">Entre na sua conta para gerenciar oficina</p>
                </div>

                <!-- Glass Card -->
                <div class="glass-card rounded-3xl p-8 shadow-2xl">
                    <form (ngSubmit)="onLogin()" #loginForm="ngForm" class="flex flex-col gap-6">
                        <!-- Error Alert -->
                        <div *ngIf="errorMessage()" class="animate-in fade-in slide-in-from-top-2 duration-300 rounded-xl bg-red-500/10 p-4 text-sm font-medium text-red-400 border border-red-500/20">
                            {{ errorMessage() }}
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="email" class="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">E-mail</label>
                            <div class="relative">
                                <i class="pi pi-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                                <input pInputText id="email" name="email" [(ngModel)]="credentials.email" required 
                                    type="email" placeholder="seu@email.com" 
                                    class="w-full !bg-slate-900/50 !border-slate-800 !text-white !pl-12 !py-4 rounded-xl focus:!border-emerald-500/50 transition-all" />
                            </div>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="password" class="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">Senha</label>
                            <div class="relative">
                                <i class="pi pi-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                                <input pInputText id="password" name="password" [(ngModel)]="credentials.password" required 
                                    type="password" placeholder="••••••••" 
                                    class="w-full !bg-slate-900/50 !border-slate-800 !text-white !pl-12 !py-4 rounded-xl focus:!border-emerald-500/50 transition-all" />
                            </div>
                        </div>

                        <div class="flex items-center justify-between px-1">
                            <div class="flex items-center gap-2">
                                <p-checkbox [binary]="true" id="remember" name="remember" [(ngModel)]="rememberMe"></p-checkbox>
                                <label for="remember" class="text-xs font-medium text-slate-300 cursor-pointer">Lembrar-me</label>
                            </div>
                            <a class="text-xs font-bold text-emerald-400 no-underline hover:text-emerald-300 transition-colors cursor-pointer">Esqueceu a senha?</a>
                        </div>

                        <button type="submit" [disabled]="loading()"
                            class="group relative mt-2 w-full overflow-hidden rounded-xl bg-emerald-500 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50">
                            <span *ngIf="!loading()" class="relative z-10 flex items-center justify-center gap-2">
                                Entrar <i class="pi pi-arrow-right text-xs"></i>
                            </span>
                            <i *ngIf="loading()" class="pi pi-spin pi-spinner relative z-10 text-xl"></i>
                            <div class="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full"></div>
                        </button>
                    </form>
                </div>

                <div class="mt-10 text-center">
                    <p class="text-xs text-slate-500">© 2026 Gestão OS. Todos os direitos reservados.</p>
                </div>
            </div>
        </div>
    `
})
export class LoginComponent {
    authService = inject(AuthService);
    router = inject(Router);

    credentials = { email: '', password: '' };
    rememberMe = false;
    loading = signal(false);
    errorMessage = signal<string | null>(null);

    onLogin() {
        if (!this.credentials.email || !this.credentials.password) return;

        this.loading.set(true);
        this.errorMessage.set(null);

        this.authService.login(this.credentials).subscribe({
            next: () => {
                this.router.navigate(['/dashboard']);
            },
            error: (err: any) => {
                this.loading.set(false);
                if (err.status === 401) {
                    this.errorMessage.set('E-mail ou senha incorretos.');
                } else if (err.status === 403) {
                    this.errorMessage.set('Esta conta está desativada.');
                } else {
                    this.errorMessage.set('Ocorreu um erro ao tentar entrar. Tente novamente.');
                }
            }
        });
    }
}
