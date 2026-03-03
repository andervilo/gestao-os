import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, UserRequest, PageResponse } from '../models/business.models';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private http = inject(HttpClient);
    private readonly API_URL = '/api/users';

    findAll(page = 0, size = 10, filters: any = {}): Observable<PageResponse<User>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', 'name,asc');

        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                params = params.set(key, filters[key]);
            }
        });

        return this.http.get<PageResponse<User>>(this.API_URL, { params });
    }

    findById(id: string): Observable<User> {
        return this.http.get<User>(`${this.API_URL}/${id}`);
    }

    create(request: UserRequest): Observable<User> {
        return this.http.post<User>(this.API_URL, request);
    }

    update(id: string, request: UserRequest): Observable<User> {
        return this.http.put<User>(`${this.API_URL}/${id}`, request);
    }

    toggleActive(id: string): Observable<User> {
        return this.http.patch<User>(`${this.API_URL}/${id}/toggle-active`, {});
    }
}
