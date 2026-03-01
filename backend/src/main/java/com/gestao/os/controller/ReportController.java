package com.gestao.os.controller;

import com.gestao.os.service.ReportService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Relatórios")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class ReportController {

        private static final MediaType XLSX = MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

        private final ReportService service;

        // HU-020 — Faturamento
        @GetMapping("/billing")
        public ResponseEntity<byte[]> billing(
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateFrom,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateTo,
                        @RequestParam(defaultValue = "PDF") String format) throws IOException {
                if ("XLSX".equalsIgnoreCase(format)) {
                        byte[] data = service.generateFinancialReportExcel(dateFrom, dateTo);
                        return ResponseEntity.ok()
                                        .header(HttpHeaders.CONTENT_DISPOSITION,
                                                        "attachment; filename=faturamento.xlsx")
                                        .contentType(XLSX).body(data);
                }
                byte[] data = service.generateFinancialReportPdf(dateFrom, dateTo);
                return ResponseEntity.ok()
                                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=faturamento.pdf")
                                .contentType(MediaType.APPLICATION_PDF).body(data);
        }

        // HU-021 — Lista de OS
        @GetMapping("/service-orders")
        public ResponseEntity<byte[]> serviceOrders(
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateFrom,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateTo,
                        @RequestParam(defaultValue = "PDF") String format) throws IOException {
                if ("XLSX".equalsIgnoreCase(format)) {
                        byte[] data = service.generateServiceOrderReportExcel(dateFrom, dateTo);
                        return ResponseEntity.ok()
                                        .header(HttpHeaders.CONTENT_DISPOSITION,
                                                        "attachment; filename=ordens-servico.xlsx")
                                        .contentType(XLSX).body(data);
                }
                byte[] data = service.generateServiceOrderReportPdf(dateFrom, dateTo);
                return ResponseEntity.ok()
                                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=ordens-servico.pdf")
                                .contentType(MediaType.APPLICATION_PDF).body(data);
        }

        // HU-021 — Serviços realizados
        @GetMapping("/services-performed")
        public ResponseEntity<byte[]> servicesPerformed(
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateFrom,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateTo,
                        @RequestParam(defaultValue = "PDF") String format) throws IOException {
                if ("XLSX".equalsIgnoreCase(format)) {
                        byte[] data = service.generateServicesPerformedExcel(dateFrom, dateTo);
                        return ResponseEntity.ok()
                                        .header(HttpHeaders.CONTENT_DISPOSITION,
                                                        "attachment; filename=servicos-realizados.xlsx")
                                        .contentType(XLSX).body(data);
                }
                byte[] data = service.generateServicesPerformedPdf(dateFrom, dateTo);
                return ResponseEntity.ok()
                                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=servicos-realizados.pdf")
                                .contentType(MediaType.APPLICATION_PDF).body(data);
        }

        // HU-021 — Peças utilizadas
        @GetMapping("/parts-used")
        public ResponseEntity<byte[]> partsUsed(
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateFrom,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateTo,
                        @RequestParam(defaultValue = "PDF") String format) throws IOException {
                if ("XLSX".equalsIgnoreCase(format)) {
                        byte[] data = service.generatePartsUsedExcel(dateFrom, dateTo);
                        return ResponseEntity.ok()
                                        .header(HttpHeaders.CONTENT_DISPOSITION,
                                                        "attachment; filename=pecas-utilizadas.xlsx")
                                        .contentType(XLSX).body(data);
                }
                byte[] data = service.generatePartsUsedPdf(dateFrom, dateTo);
                return ResponseEntity.ok()
                                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=pecas-utilizadas.pdf")
                                .contentType(MediaType.APPLICATION_PDF).body(data);
        }

        // HU-022 — Estoque
        @GetMapping("/inventory")
        public ResponseEntity<byte[]> inventory(
                        @RequestParam(defaultValue = "PDF") String format) throws IOException {
                if ("XLSX".equalsIgnoreCase(format)) {
                        byte[] data = service.generateStockReportExcel();
                        return ResponseEntity.ok()
                                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=estoque.xlsx")
                                        .contentType(XLSX).body(data);
                }
                byte[] data = service.generateStockReportPdf();
                return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=estoque.pdf")
                                .contentType(MediaType.APPLICATION_PDF).body(data);
        }

        // HU-022 — Produtividade por mecânico
        @GetMapping("/mechanic-productivity")
        public ResponseEntity<byte[]> mechanicProductivity(
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateFrom,
                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateTo,
                        @RequestParam(defaultValue = "PDF") String format) throws IOException {
                if ("XLSX".equalsIgnoreCase(format)) {
                        byte[] data = service.generateMechanicProductivityExcel(dateFrom, dateTo);
                        return ResponseEntity.ok()
                                        .header(HttpHeaders.CONTENT_DISPOSITION,
                                                        "attachment; filename=produtividade-mecanicos.xlsx")
                                        .contentType(XLSX).body(data);
                }
                byte[] data = service.generateMechanicProductivityPdf(dateFrom, dateTo);
                return ResponseEntity.ok()
                                .header(HttpHeaders.CONTENT_DISPOSITION,
                                                "attachment; filename=produtividade-mecanicos.pdf")
                                .contentType(MediaType.APPLICATION_PDF).body(data);
        }
}
