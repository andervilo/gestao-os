import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ServiceOrder, ServiceOrderRequest, ServiceOrderItem, ServiceOrderItemRequest, PartUsage, PartUsageRequest, PageResponse } from '../models/business.models';

@Injectable({
    providedIn: 'root'
})
export class ServiceOrderService {
    private http = inject(HttpClient);
    private readonly API_URL = '/api/service-orders';

    findAll(page = 0, size = 10, filters: any = {}): Observable<PageResponse<ServiceOrder>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString())
            .set('sort', 'entryDate,desc');

        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                params = params.set(key, filters[key]);
            }
        });

        return this.http.get<PageResponse<ServiceOrder>>(this.API_URL, { params });
    }

    findById(id: string): Observable<ServiceOrder> {
        return this.http.get<ServiceOrder>(`${this.API_URL}/${id}`);
    }

    create(request: ServiceOrderRequest): Observable<ServiceOrder> {
        return this.http.post<ServiceOrder>(this.API_URL, request);
    }

    update(id: string, request: ServiceOrderRequest): Observable<ServiceOrder> {
        return this.http.put<ServiceOrder>(`${this.API_URL}/${id}`, request);
    }

    updateStatus(id: string, status: string): Observable<ServiceOrder> {
        return this.http.patch<ServiceOrder>(`${this.API_URL}/${id}/status`, { status });
    }

    // Items (Services)
    addItem(id: string, request: ServiceOrderItemRequest): Observable<ServiceOrderItem> {
        return this.http.post<ServiceOrderItem>(`${this.API_URL}/${id}/items`, request);
    }

    removeItem(id: string, itemId: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/${id}/items/${itemId}`);
    }

    updateItemStatus(id: string, itemId: string, status: string): Observable<ServiceOrderItem> {
        return this.http.patch<ServiceOrderItem>(`${this.API_URL}/${id}/items/${itemId}/status`, { status });
    }

    // Parts
    addPart(id: string, request: PartUsageRequest): Observable<PartUsage> {
        return this.http.post<PartUsage>(`${this.API_URL}/${id}/parts`, request);
    }

    removePart(id: string, usageId: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/${id}/parts/${usageId}`);
    }

    // Reports
    downloadPdf(id: string): Observable<Blob> {
        return this.http.get(`${this.API_URL}/${id}/pdf`, { responseType: 'blob' });
    }
}
