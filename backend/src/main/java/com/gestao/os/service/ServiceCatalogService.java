package com.gestao.os.service;

import com.gestao.os.exception.custom.DuplicateEntryException;
import com.gestao.os.exception.custom.ResourceNotFoundException;
import com.gestao.os.mapper.ServiceMapper;
import com.gestao.os.model.dto.service.ServiceRequest;
import com.gestao.os.model.dto.service.ServiceResponse;
import com.gestao.os.model.entity.Service;
import com.gestao.os.model.enums.ServiceCategory;
import com.gestao.os.repository.ServiceRepository;
import com.gestao.os.repository.spec.ServiceSpec;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@org.springframework.stereotype.Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ServiceCatalogService {

    private final ServiceRepository repo;
    private final ServiceMapper mapper;

    public Page<ServiceResponse> list(String name, ServiceCategory category, Boolean active, Pageable pageable) {
        return repo.findAll(ServiceSpec.build(name, category, active), pageable).map(mapper::toResponse);
    }

    public ServiceResponse findById(UUID id) {
        return mapper.toResponse(getOrThrow(id));
    }

    @Transactional
    public ServiceResponse create(ServiceRequest request) {
        if (repo.existsByCode(request.getCode()))
            throw new DuplicateEntryException("código", request.getCode());
        return mapper.toResponse(repo.save(mapper.toEntity(request)));
    }

    @Transactional
    public ServiceResponse update(UUID id, ServiceRequest request) {
        Service svc = getOrThrow(id);
        if (repo.existsByCodeAndIdNot(request.getCode(), id))
            throw new DuplicateEntryException("código", request.getCode());
        mapper.updateEntity(request, svc);
        return mapper.toResponse(repo.save(svc));
    }

    @Transactional
    public ServiceResponse toggleActive(UUID id) {
        Service svc = getOrThrow(id);
        svc.setActive(!svc.isActive());
        return mapper.toResponse(repo.save(svc));
    }

    private Service getOrThrow(UUID id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Serviço", id));
    }
}
