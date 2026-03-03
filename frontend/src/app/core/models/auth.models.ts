export interface User {
    id: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'MANAGER' | 'RECEPTIONIST' | 'MECHANIC';
}

export interface AuthResponse {
    token: string;
    type: string;
    userId: string;
    name: string;
    role: 'ADMIN' | 'MANAGER' | 'RECEPTIONIST' | 'MECHANIC';
}
