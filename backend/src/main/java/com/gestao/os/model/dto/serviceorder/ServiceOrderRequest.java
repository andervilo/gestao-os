package com.gestao.os.model.dto.serviceorder;

import com.gestao.os.model.enums.Priority;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class ServiceOrderRequest {
    @NotNull
    private UUID customerId;
    @NotNull
    private UUID vehicleId;
    private UUID mechanicId;
    private int entryMileage;
    private String customerComplaint;
    private String technicalDiagnosis;
    private Priority priority;
    private LocalDateTime estimatedCompletionDate;
    private BigDecimal discountPercent;
    private String internalNotes;
}
