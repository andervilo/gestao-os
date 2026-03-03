import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Part, PartRequest, PageResponse } from '../models/business.models';

@Injectable({
    providedIn: 'root'
})
export class PartInventoryService {
    private http = inject(HttpClient);
    private readonly API_URL = '/api/parts';

    findAll(page = 0, size = 10, filters: any = {}): Observable<PageResponse<Part>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', 'name,asc');

        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                params = params.set(key, filters[key]);
            }
        });

        return this.http.get<PageResponse<Part>>(this.API_URL, { params });
    }

    findLowStock(): Observable<Part[]> {
        return this.http.get<Part[]>(`${this.API_URL}/low-stock`);
    }

    findById(id: string): Observable<Part> {
        return this.http.get<Part>(`${this.API_URL}/${id}`);
    }

    create(part: PartRequest): Observable<Part> {
        return this.http.post<Part>(this.API_URL, part);
    }

    update(id: string, part: PartRequest): Observable<Part> {
        return this.http.put<Part>(`${this.API_URL}/${id}`, part);
    }

    toggleActive(id: string): Observable<void> {
        return this.http.patch<void>(`${this.API_URL}/${id}/toggle-active`, {});
    }
}
