package com.gestao.os.model.dto.customer;

import com.gestao.os.model.enums.PersonType;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class CustomerResponse {
    private UUID id;
    private String name;
    private String cpfCnpj;
    private PersonType personType;
    private String email;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String zipCode;
    private boolean active;
    private LocalDateTime createdAt;
}
