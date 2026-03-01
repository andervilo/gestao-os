package com.gestao.os.model.dto.vehicle;

import com.gestao.os.model.enums.FuelType;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class VehicleResponse {
    private UUID id;
    private UUID customerId;
    private String customerName;
    private String licensePlate;
    private String brand;
    private String model;
    private String color;
    private Integer year;
    private String chassisNumber;
    private String engineNumber;
    private int currentMileage;
    private FuelType fuelType;
    private boolean active;
    private LocalDateTime createdAt;
}
