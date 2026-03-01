package com.gestao.os.model.dto.serviceorder;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class ServiceOrderItemRequest {
    @NotNull
    private UUID serviceId;
    private UUID mechanicId;
    private String description;
    @Min(1)
    private int quantity = 1;
    @NotNull
    private BigDecimal unitPrice;
    private BigDecimal discount = BigDecimal.ZERO;
}
