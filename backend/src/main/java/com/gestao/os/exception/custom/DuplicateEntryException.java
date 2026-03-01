package com.gestao.os.exception.custom;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class DuplicateEntryException extends RuntimeException {
    public DuplicateEntryException(String field, Object value) {
        super("Já existe um registro com " + field + " '" + value + "'");
    }
}
