package com.gestao.os.model.dto.auth;

import com.gestao.os.model.enums.UserRole;
import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String type;
    private UUID userId;
    private String name;
    private UserRole role;
}
