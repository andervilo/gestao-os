package com.gestao.os.model.dto.serviceorder;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class PartUsageRequest {
    @NotNull
    private UUID partId;
    @Min(1)
    private int quantity = 1;
}
