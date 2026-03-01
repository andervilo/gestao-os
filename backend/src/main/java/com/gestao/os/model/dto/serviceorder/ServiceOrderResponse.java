package com.gestao.os.model.dto.serviceorder;

import com.gestao.os.model.enums.Priority;
import com.gestao.os.model.enums.ServiceOrderStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class ServiceOrderResponse {
    private UUID id;
    private String orderNumber;
    private UUID customerId;
    private String customerName;
    private UUID vehicleId;
    private String vehiclePlate;
    private String vehicleModel;
    private UUID mechanicId;
    private String mechanicName;
    private UUID createdById;
    private String createdByName;
    private int entryMileage;
    private String customerComplaint;
    private String technicalDiagnosis;
    private ServiceOrderStatus status;
    private Priority priority;
    private LocalDateTime entryDate;
    private LocalDateTime estimatedCompletionDate;
    private LocalDateTime completionDate;
    private LocalDateTime deliveryDate;
    private BigDecimal laborTotal;
    private BigDecimal partsTotal;
    private BigDecimal discountPercent;
    private BigDecimal totalAmount;
    private String internalNotes;
    private List<ServiceOrderItemResponse> items;
    private List<PartUsageResponse> partUsages;
    private LocalDateTime createdAt;
}
