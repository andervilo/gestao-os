package com.gestao.os.model.vo;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Documento {

    @Column(name = "cpf_cnpj", unique = true, nullable = false, length = 14)
    private String value;

    public Documento(String value) {
        if (value == null || !isValid(value)) {
            throw new IllegalArgumentException("CPF/CNPJ inválido: " + value);
        }
        this.value = value.replaceAll("[^0-9]", "");
    }

    private static boolean isValid(String value) {
        String digits = value.replaceAll("[^0-9]", "");
        if (digits.length() == 11)
            return isValidCpf(digits);
        if (digits.length() == 14)
            return isValidCnpj(digits);
        return false;
    }

    private static boolean isValidCpf(String cpf) {
        if (cpf.matches("(\\d)\\1{10}"))
            return false;
        int sum = 0;
        for (int i = 0; i < 9; i++)
            sum += (cpf.charAt(i) - '0') * (10 - i);
        int d1 = 11 - (sum % 11);
        if (d1 >= 10)
            d1 = 0;
        if (d1 != (cpf.charAt(9) - '0'))
            return false;
        sum = 0;
        for (int i = 0; i < 10; i++)
            sum += (cpf.charAt(i) - '0') * (11 - i);
        int d2 = 11 - (sum % 11);
        if (d2 >= 10)
            d2 = 0;
        return d2 == (cpf.charAt(10) - '0');
    }

    private static boolean isValidCnpj(String cnpj) {
        if (cnpj.matches("(\\d)\\1{13}"))
            return false;
        int[] weights1 = { 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 };
        int sum = 0;
        for (int i = 0; i < 12; i++)
            sum += (cnpj.charAt(i) - '0') * weights1[i];
        int d1 = sum % 11 < 2 ? 0 : 11 - (sum % 11);
        if (d1 != (cnpj.charAt(12) - '0'))
            return false;
        int[] weights2 = { 6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2 };
        sum = 0;
        for (int i = 0; i < 13; i++)
            sum += (cnpj.charAt(i) - '0') * weights2[i];
        int d2 = sum % 11 < 2 ? 0 : 11 - (sum % 11);
        return d2 == (cnpj.charAt(13) - '0');
    }

    @Override
    public String toString() {
        return value;
    }
}
