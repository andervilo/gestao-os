package com.gestao.os.model.vo;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Placa {

    // Antigo: ABC1234 | Mercosul: ABC1D23
    private static final java.util.regex.Pattern PATTERN = java.util.regex.Pattern.compile(
            "^[A-Z]{3}\\d{4}$|^[A-Z]{3}\\d[A-Z]\\d{2}$",
            java.util.regex.Pattern.CASE_INSENSITIVE);

    @Column(name = "license_plate", unique = true, nullable = false, length = 8)
    private String value;

    public Placa(String value) {
        if (value == null || !PATTERN.matcher(value.replace("-", "").toUpperCase()).matches()) {
            throw new IllegalArgumentException("Placa inválida: " + value);
        }
        this.value = value.replace("-", "").toUpperCase();
    }

    @Override
    public String toString() {
        return value;
    }
}
