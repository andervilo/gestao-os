package com.gestao.os.model.dto.customer;

import com.gestao.os.model.enums.PersonType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CustomerRequest {
    @NotBlank
    @Size(max = 150)
    private String name;

    @NotBlank
    private String cpfCnpj;

    @NotNull
    private PersonType personType;

    private String email;
    private String phone;
    private String address;
    private String city;

    @Size(max = 2)
    private String state;

    @Size(max = 8)
    private String zipCode;
}
