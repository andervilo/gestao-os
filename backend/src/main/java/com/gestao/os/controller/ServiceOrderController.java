package com.gestao.os.controller;

import com.gestao.os.model.dto.serviceorder.*;
import com.gestao.os.model.enums.Priority;
import com.gestao.os.model.enums.ServiceOrderItemStatus;
import com.gestao.os.model.enums.ServiceOrderStatus;
import com.gestao.os.service.ServiceOrderReportService;
import com.gestao.os.service.ServiceOrderService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.UUID;

@RestController
@RequestMapping("/api/service-orders")
@RequiredArgsConstructor
@Tag(name = "Ordens de Serviço")
public class ServiceOrderController {

    private final ServiceOrderService service;
    private final ServiceOrderReportService reportService;

    @GetMapping
    public ResponseEntity<Page<ServiceOrderResponse>> list(
            @RequestParam(required = false) ServiceOrderStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) UUID customerId,
            @RequestParam(required = false) UUID vehicleId,
            @RequestParam(required = false) UUID mechanicId,
            @RequestParam(required = false) String orderNumber,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateTo,
            @PageableDefault(size = 20, sort = "entryDate") Pageable pageable) {
        return ResponseEntity.ok(
                service.list(status, priority, customerId, vehicleId, mechanicId, orderNumber, dateFrom, dateTo,
                        pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceOrderResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(service.findById(id));
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable UUID id) {
        byte[] pdfBytes = reportService.generateServiceOrderPdf(id);
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"ordem_de_servico_" + id + ".pdf\"")
                .header("Content-Type", "application/pdf")
                .body(pdfBytes);
    }

    @PostMapping
    public ResponseEntity<ServiceOrderResponse> create(@Valid @RequestBody ServiceOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceOrderResponse> update(@PathVariable UUID id,
            @Valid @RequestBody ServiceOrderRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ServiceOrderResponse> updateStatus(
            @PathVariable UUID id, @Valid @RequestBody StatusTransitionRequest request) {
        return ResponseEntity.ok(service.updateStatus(id, request));
    }

    @PostMapping("/{id}/items")
    public ResponseEntity<ServiceOrderResponse> addItem(
            @PathVariable UUID id, @Valid @RequestBody ServiceOrderItemRequest request) {
        return ResponseEntity.ok(service.addItem(id, request));
    }

    @DeleteMapping("/{id}/items/{itemId}")
    public ResponseEntity<ServiceOrderResponse> removeItem(@PathVariable UUID id, @PathVariable UUID itemId) {
        return ResponseEntity.ok(service.removeItem(id, itemId));
    }

    @PatchMapping("/{id}/items/{itemId}/status")
    public ResponseEntity<ServiceOrderResponse> updateItemStatus(
            @PathVariable UUID id, @PathVariable UUID itemId,
            @RequestParam ServiceOrderItemStatus status) {
        return ResponseEntity.ok(service.updateItemStatus(id, itemId, status));
    }

    @PostMapping("/{id}/parts")
    public ResponseEntity<ServiceOrderResponse> addPart(
            @PathVariable UUID id, @Valid @RequestBody PartUsageRequest request) {
        return ResponseEntity.ok(service.addPart(id, request));
    }

    @DeleteMapping("/{id}/parts/{usageId}")
    public ResponseEntity<ServiceOrderResponse> removePart(@PathVariable UUID id, @PathVariable UUID usageId) {
        return ResponseEntity.ok(service.removePart(id, usageId));
    }
}
