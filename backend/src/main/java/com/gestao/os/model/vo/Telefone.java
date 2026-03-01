package com.gestao.os.model.vo;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Telefone {

    @Column(name = "phone", length = 20)
    private String value;

    public Telefone(String value) {
        if (value != null) {
            String digits = value.replaceAll("[^0-9]", "");
            if (digits.length() < 10 || digits.length() > 11) {
                throw new IllegalArgumentException("Telefone inválido: " + value);
            }
        }
        this.value = value;
    }

    @Override
    public String toString() {
        return value;
    }
}
