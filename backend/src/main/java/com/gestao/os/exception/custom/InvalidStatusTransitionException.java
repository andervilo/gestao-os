package com.gestao.os.exception.custom;

import com.gestao.os.model.enums.ServiceOrderStatus;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
public class InvalidStatusTransitionException extends RuntimeException {
    public InvalidStatusTransitionException(ServiceOrderStatus from, ServiceOrderStatus to) {
        super("Transição de status inválida: " + from + " → " + to);
    }
}
