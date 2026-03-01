package com.gestao.os.model.dto.user;

import com.gestao.os.model.enums.UserRole;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class UserResponse {
    private UUID id;
    private String name;
    private String email;
    private UserRole role;
    private boolean active;
    private LocalDateTime createdAt;
}
