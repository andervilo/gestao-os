package com.gestao.os.model.dto.service;

import com.gestao.os.model.enums.ServiceCategory;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class ServiceResponse {
    private UUID id;
    private String code;
    private String name;
    private String description;
    private ServiceCategory category;
    private BigDecimal price;
    private int estimatedMinutes;
    private boolean active;
    private LocalDateTime createdAt;
}
