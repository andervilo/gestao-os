package com.gestao.os.service;

import com.gestao.os.exception.custom.DuplicateEntryException;
import com.gestao.os.exception.custom.ResourceNotFoundException;
import com.gestao.os.mapper.UserMapper;
import com.gestao.os.model.dto.user.UserRequest;
import com.gestao.os.model.dto.user.UserResponse;
import com.gestao.os.model.entity.User;
import com.gestao.os.model.vo.Email;
import com.gestao.os.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository repo;
    private final UserMapper mapper;
    private final PasswordEncoder passwordEncoder;

    public Page<UserResponse> list(Pageable pageable) {
        return repo.findAll(pageable).map(mapper::toResponse);
    }

    public UserResponse findById(UUID id) {
        return mapper.toResponse(getOrThrow(id));
    }

    @Transactional
    public UserResponse create(UserRequest request) {
        if (repo.existsByEmailValue(request.getEmail())) {
            throw new DuplicateEntryException("e-mail", request.getEmail());
        }
        User user = mapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        return mapper.toResponse(repo.save(user));
    }

    @Transactional
    public UserResponse update(UUID id, UserRequest request) {
        User user = getOrThrow(id);
        if (!user.getEmail().getValue().equals(request.getEmail())
                && repo.existsByEmailValue(request.getEmail())) {
            throw new DuplicateEntryException("e-mail", request.getEmail());
        }
        user.setName(request.getName());
        user.setEmail(new Email(request.getEmail()));
        user.setRole(request.getRole());
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        return mapper.toResponse(repo.save(user));
    }

    @Transactional
    public UserResponse toggleActive(UUID id) {
        User user = getOrThrow(id);
        user.setActive(!user.isActive());
        return mapper.toResponse(repo.save(user));
    }

    private User getOrThrow(UUID id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Usuário", id));
    }
}
