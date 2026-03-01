package com.gestao.os.model.dto.serviceorder;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class PartUsageResponse {
    private UUID id;
    private UUID partId;
    private String partName;
    private int quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalPrice;
    private LocalDateTime usedAt;
}
