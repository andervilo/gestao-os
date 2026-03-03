import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, User } from '../models/auth.models';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private readonly API_URL = '/api/auth';

    private userSignal = signal<User | null>(this.getUserFromStorage());
    currentUser = computed(() => this.userSignal());
    isAuthenticated = computed(() => !!this.userSignal());

    login(credentials: { email: string; password: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
            tap((response) => {
                this.setSession(response);
            })
        );
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.userSignal.set(null);
        this.router.navigate(['/login']);
    }

    private setSession(authResult: AuthResponse) {
        localStorage.setItem('token', authResult.token);
        const user: User = {
            id: authResult.userId,
            name: authResult.name,
            email: '', // Backend doesn't return email in login response, but we can store it from request if needed
            role: authResult.role
        };
        localStorage.setItem('user', JSON.stringify(user));
        this.userSignal.set(user);
    }

    private getUserFromStorage(): User | null {
        const userJson = localStorage.getItem('user');
        return userJson ? JSON.parse(userJson) : null;
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }
}
