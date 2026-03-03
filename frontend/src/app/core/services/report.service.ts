import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ReportService {
    private http = inject(HttpClient);
    private readonly API_URL = '/api/reports';

    downloadReport(type: string, dateFrom: Date, dateTo: Date, format: 'PDF' | 'XLSX'): Observable<Blob> {
        const params = new HttpParams()
            .set('dateFrom', dateFrom.toISOString())
            .set('dateTo', dateTo.toISOString())
            .set('format', format);

        return this.http.get(`${this.API_URL}/${type}`, {
            params,
            responseType: 'blob'
        });
    }

    saveFile(blob: Blob, filename: string) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);
    }
}
