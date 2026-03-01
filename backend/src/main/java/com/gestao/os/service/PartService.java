package com.gestao.os.service;

import com.gestao.os.exception.custom.DuplicateEntryException;
import com.gestao.os.exception.custom.ResourceNotFoundException;
import com.gestao.os.mapper.PartMapper;
import com.gestao.os.model.dto.part.PartRequest;
import com.gestao.os.model.dto.part.PartResponse;
import com.gestao.os.model.entity.Part;
import com.gestao.os.model.enums.PartCategory;
import com.gestao.os.repository.PartRepository;
import com.gestao.os.repository.spec.PartSpec;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PartService {

    private final PartRepository repo;
    private final PartMapper mapper;

    public Page<PartResponse> list(String name, String code, PartCategory category, Boolean active, Pageable pageable) {
        return repo.findAll(PartSpec.build(name, code, category, active), pageable).map(mapper::toResponse);
    }

    public PartResponse findById(UUID id) {
        return mapper.toResponse(getOrThrow(id));
    }

    public List<PartResponse> findLowStock() {
        return repo.findLowStock().stream().map(mapper::toResponse).toList();
    }

    @Transactional
    public PartResponse create(PartRequest request) {
        if (repo.existsByCode(request.getCode()))
            throw new DuplicateEntryException("código", request.getCode());
        return mapper.toResponse(repo.save(mapper.toEntity(request)));
    }

    @Transactional
    public PartResponse update(UUID id, PartRequest request) {
        Part part = getOrThrow(id);
        if (repo.existsByCodeAndIdNot(request.getCode(), id))
            throw new DuplicateEntryException("código", request.getCode());
        mapper.updateEntity(request, part);
        return mapper.toResponse(repo.save(part));
    }

    @Transactional
    public PartResponse toggleActive(UUID id) {
        Part part = getOrThrow(id);
        part.setActive(!part.isActive());
        return mapper.toResponse(repo.save(part));
    }

    Part getOrThrow(UUID id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Peça", id));
    }
}
