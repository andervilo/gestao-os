package com.gestao.os.model.vo;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Embeddable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Ano {

    @Column(name = "year", nullable = false)
    private Integer value;

    public Ano(Integer value) {
        int currentYear = LocalDate.now().getYear();
        if (value == null || value < 1900 || value > currentYear + 1) {
            throw new IllegalArgumentException(
                    "Ano inválido: " + value + ". Deve ser entre 1900 e " + (currentYear + 1));
        }
        this.value = value;
    }

    @Override
    public String toString() {
        return String.valueOf(value);
    }
}
