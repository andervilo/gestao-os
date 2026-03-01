package com.gestao.os.model.dto.part;

import com.gestao.os.model.enums.PartCategory;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class PartResponse {
    private UUID id;
    private String code;
    private String name;
    private String description;
    private String brand;
    private PartCategory category;
    private BigDecimal costPrice;
    private BigDecimal salePrice;
    private int stockQuantity;
    private int minStockLevel;
    private String location;
    private boolean active;
    private boolean lowStock;
    private LocalDateTime createdAt;
}
