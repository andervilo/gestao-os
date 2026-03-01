package com.gestao.os.model.dto.part;

import com.gestao.os.model.enums.PartCategory;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PartRequest {
    @NotBlank
    @Size(max = 20)
    private String code;
    @NotBlank
    @Size(max = 150)
    private String name;
    @Size(max = 500)
    private String description;
    @Size(max = 100)
    private String brand;
    @NotNull
    private PartCategory category;
    @NotNull
    @DecimalMin("0.00")
    private BigDecimal costPrice;
    @NotNull
    @DecimalMin("0.00")
    private BigDecimal salePrice;
    @Min(0)
    private int stockQuantity;
    @Min(0)
    private int minStockLevel;
    @Size(max = 100)
    private String location;
}
