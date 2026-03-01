package com.gestao.os.model.dto.serviceorder;

import com.gestao.os.model.enums.ServiceOrderItemStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class ServiceOrderItemResponse {
    private UUID id;
    private UUID serviceId;
    private String serviceName;
    private UUID mechanicId;
    private String mechanicName;
    private String description;
    private int quantity;
    private BigDecimal unitPrice;
    private BigDecimal discount;
    private BigDecimal totalPrice;
    private ServiceOrderItemStatus status;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
}
