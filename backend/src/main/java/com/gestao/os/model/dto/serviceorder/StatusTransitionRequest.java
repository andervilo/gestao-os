package com.gestao.os.model.dto.serviceorder;

import com.gestao.os.model.enums.ServiceOrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StatusTransitionRequest {
    @NotNull
    private ServiceOrderStatus status;
    private String reason;
}
