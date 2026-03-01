package com.gestao.os.service;

import com.gestao.os.exception.custom.DuplicateEntryException;
import com.gestao.os.exception.custom.ResourceNotFoundException;
import com.gestao.os.mapper.CustomerMapper;
import com.gestao.os.model.dto.customer.CustomerRequest;
import com.gestao.os.model.dto.customer.CustomerResponse;
import com.gestao.os.model.entity.Customer;
import com.gestao.os.model.enums.PersonType;
import com.gestao.os.repository.CustomerRepository;
import com.gestao.os.repository.spec.CustomerSpec;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.gestao.os.mapper.ServiceOrderMapper;
import com.gestao.os.model.dto.serviceorder.ServiceOrderResponse;
import com.gestao.os.repository.ServiceOrderRepository;
import com.gestao.os.repository.spec.ServiceOrderSpec;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CustomerService {

    private final CustomerRepository repo;
    private final CustomerMapper mapper;
    private final ServiceOrderRepository soRepo;
    private final ServiceOrderMapper soMapper;

    public Page<CustomerResponse> list(String name, String cpfCnpj, String city, Boolean active, Pageable pageable) {
        return repo.findAll(CustomerSpec.build(name, cpfCnpj, city, active), pageable)
                .map(mapper::toResponse);
    }

    public CustomerResponse findById(UUID id) {
        return mapper.toResponse(getOrThrow(id));
    }

    public Page<ServiceOrderResponse> getServiceOrders(UUID customerId, Pageable pageable) {
        getOrThrow(customerId); // validate customer exists
        return soRepo.findAll(ServiceOrderSpec.build(null, null, customerId, null, null, null, null, null), pageable)
                .map(soMapper::toResponse);
    }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        String cleanCpfCnpj = request.getCpfCnpj().replaceAll("[^0-9]", "");
        if (repo.existsByCpfCnpj(cleanCpfCnpj)) {
            throw new DuplicateEntryException("CPF/CNPJ", request.getCpfCnpj());
        }
        Customer customer = mapper.toEntity(request);
        return mapper.toResponse(repo.save(customer));
    }

    @Transactional
    public CustomerResponse update(UUID id, CustomerRequest request) {
        Customer customer = getOrThrow(id);
        String cleanCpfCnpj = request.getCpfCnpj().replaceAll("[^0-9]", "");
        if (repo.existsByCpfCnpjAndIdNot(cleanCpfCnpj, id)) {
            throw new DuplicateEntryException("CPF/CNPJ", request.getCpfCnpj());
        }
        mapper.updateEntity(request, customer);
        return mapper.toResponse(repo.save(customer));
    }

    @Transactional
    public CustomerResponse toggleActive(UUID id) {
        Customer customer = getOrThrow(id);
        customer.setActive(!customer.isActive());
        return mapper.toResponse(repo.save(customer));
    }

    private Customer getOrThrow(UUID id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Cliente", id));
    }
}
