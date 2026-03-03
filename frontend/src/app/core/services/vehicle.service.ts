import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Vehicle, VehicleRequest, PageResponse } from '../models/business.models';

@Injectable({
    providedIn: 'root'
})
export class VehicleService {
    private http = inject(HttpClient);
    private readonly API_URL = '/api/vehicles';

    findAll(page = 0, size = 10, filters: any = {}): Observable<PageResponse<Vehicle>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', 'model,asc');

        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                params = params.set(key, filters[key]);
            }
        });

        return this.http.get<PageResponse<Vehicle>>(this.API_URL, { params });
    }

    findById(id: string): Observable<Vehicle> {
        return this.http.get<Vehicle>(`${this.API_URL}/${id}`);
    }

    create(vehicle: VehicleRequest): Observable<Vehicle> {
        return this.http.post<Vehicle>(this.API_URL, vehicle);
    }

    update(id: string, vehicle: VehicleRequest): Observable<Vehicle> {
        return this.http.put<Vehicle>(`${this.API_URL}/${id}`, vehicle);
    }

    findByPlate(plate: string): Observable<Vehicle> {
        return this.http.get<Vehicle>(`${this.API_URL}/plate/${plate}`);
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
