import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Service, ServiceRequest, PageResponse } from '../models/business.models';

@Injectable({
    providedIn: 'root'
})
export class ServiceCatalogService {
    private http = inject(HttpClient);
    private readonly API_URL = '/api/services';

    findAll(page = 0, size = 10, filters: any = {}): Observable<PageResponse<Service>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', 'name,asc');

        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                params = params.set(key, filters[key]);
            }
        });

        return this.http.get<PageResponse<Service>>(this.API_URL, { params });
    }

    findById(id: string): Observable<Service> {
        return this.http.get<Service>(`${this.API_URL}/${id}`);
    }

    create(service: ServiceRequest): Observable<Service> {
        return this.http.post<Service>(this.API_URL, service);
    }

    update(id: string, service: ServiceRequest): Observable<Service> {
        return this.http.put<Service>(`${this.API_URL}/${id}`, service);
    }

    toggleActive(id: string): Observable<void> {
        return this.http.patch<void>(`${this.API_URL}/${id}/toggle-active`, {});
    }
}
