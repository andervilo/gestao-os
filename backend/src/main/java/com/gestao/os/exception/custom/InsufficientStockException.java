package com.gestao.os.exception.custom;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
public class InsufficientStockException extends RuntimeException {
    public InsufficientStockException(String partName, int available, int requested) {
        super("Estoque insuficiente para '" + partName + "': disponível=" + available + ", solicitado=" + requested);
    }
}
