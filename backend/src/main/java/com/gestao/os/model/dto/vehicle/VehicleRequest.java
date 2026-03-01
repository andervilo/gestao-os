package com.gestao.os.model.dto.vehicle;

import com.gestao.os.model.enums.FuelType;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.util.UUID;

@Data
public class VehicleRequest {
    @NotNull
    private UUID customerId;

    @NotBlank
    private String licensePlate;

    @NotBlank
    @Size(max = 50)
    private String brand;

    @NotBlank
    @Size(max = 100)
    private String model;

    @Size(max = 50)
    private String color;

    @NotNull
    @Min(1900)
    private Integer year;

    @Size(max = 17)
    private String chassisNumber;

    @Size(max = 50)
    private String engineNumber;

    @Min(0)
    private int currentMileage;

    @NotNull
    private FuelType fuelType;
}
