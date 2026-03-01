package com.gestao.os.model.dto.user;

import com.gestao.os.model.enums.UserRole;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UserRequest {
    @NotBlank
    @Size(max = 150)
    private String name;
    @NotBlank
    @Email
    private String email;
    @Size(min = 6, message = "Senha deve ter no mínimo 6 caracteres")
    private String password;
    @NotNull
    private UserRole role;
}
