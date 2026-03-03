import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Customer, CustomerRequest, PageResponse } from '../models/business.models';

@Injectable({
    providedIn: 'root'
})
export class CustomerService {
    private http = inject(HttpClient);
    private readonly API_URL = '/api/customers';

    findAll(page = 0, size = 10, filters: any = {}): Observable<PageResponse<Customer>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', 'name,asc');

        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                params = params.set(key, filters[key]);
            }
        });

        return this.http.get<PageResponse<Customer>>(this.API_URL, { params });
    }

    findById(id: string): Observable<Customer> {
        return this.http.get<Customer>(`${this.API_URL}/${id}`);
    }

    create(customer: CustomerRequest): Observable<Customer> {
        return this.http.post<Customer>(this.API_URL, customer);
    }

    update(id: string, customer: CustomerRequest): Observable<Customer> {
        return this.http.put<Customer>(`${this.API_URL}/${id}`, customer);
    }

    toggleActive(id: string): Observable<void> {
        return this.http.patch<void>(`${this.API_URL}/${id}/toggle-active`, {});
    }

    getServiceOrders(id: string, page = 0, size = 10): Observable<PageResponse<any>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<PageResponse<any>>(`${this.API_URL}/${id}/service-orders`, { params });
    }
}
