package com.gestao.os.service;

import com.gestao.os.exception.custom.DuplicateEntryException;
import com.gestao.os.exception.custom.ResourceNotFoundException;
import com.gestao.os.mapper.VehicleMapper;
import com.gestao.os.model.dto.vehicle.VehicleRequest;
import com.gestao.os.model.dto.vehicle.VehicleResponse;
import com.gestao.os.model.entity.Customer;
import com.gestao.os.model.entity.Vehicle;
import com.gestao.os.model.enums.FuelType;
import com.gestao.os.repository.CustomerRepository;
import com.gestao.os.repository.VehicleRepository;
import com.gestao.os.repository.spec.VehicleSpec;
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
public class VehicleService {

    private final VehicleRepository repo;
    private final CustomerRepository customerRepo;
    private final VehicleMapper mapper;
    private final ServiceOrderRepository soRepo;
    private final ServiceOrderMapper soMapper;

    public Page<VehicleResponse> list(UUID customerId, String plate, String brand,
            String model, FuelType fuelType, Boolean active, Pageable pageable) {
        return repo.findAll(VehicleSpec.build(customerId, plate, brand, model, fuelType, active), pageable)
                .map(mapper::toResponse);
    }

    public VehicleResponse findById(UUID id) {
        return mapper.toResponse(getOrThrow(id));
    }

    public Page<ServiceOrderResponse> getServiceOrders(UUID vehicleId, Pageable pageable) {
        getOrThrow(vehicleId); // validate vehicle exists
        return soRepo.findAll(ServiceOrderSpec.build(null, null, null, vehicleId, null, null, null, null), pageable)
                .map(soMapper::toResponse);
    }

    @Transactional
    public VehicleResponse create(VehicleRequest request) {
        String plate = request.getLicensePlate().replace("-", "").toUpperCase();
        if (repo.existsByLicensePlate(plate)) {
            throw new DuplicateEntryException("placa", request.getLicensePlate());
        }
        Customer customer = customerRepo.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.getCustomerId()));
        Vehicle vehicle = mapper.toEntity(request);
        vehicle.setCustomer(customer);
        return mapper.toResponse(repo.save(vehicle));
    }

    @Transactional
    public VehicleResponse update(UUID id, VehicleRequest request) {
        Vehicle vehicle = getOrThrow(id);
        String plate = request.getLicensePlate().replace("-", "").toUpperCase();
        if (repo.existsByLicensePlateAndIdNot(plate, id)) {
            throw new DuplicateEntryException("placa", request.getLicensePlate());
        }
        if (!request.getCustomerId().equals(vehicle.getCustomer().getId())) {
            Customer customer = customerRepo.findById(request.getCustomerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.getCustomerId()));
            vehicle.setCustomer(customer);
        }
        mapper.updateEntity(request, vehicle);
        return mapper.toResponse(repo.save(vehicle));
    }

    @Transactional(readOnly = true)
    public VehicleResponse findByPlate(String plate) {
        String formattedPlate = plate.replace("-", "").toUpperCase();
        return repo.findByLicensePlate(formattedPlate)
                .map(mapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Veículo com placa '" + plate + "' não encontrado"));
    }

    @Transactional
    public VehicleResponse toggleActive(UUID id) {
        Vehicle vehicle = getOrThrow(id);
        vehicle.setActive(!vehicle.isActive());
        return mapper.toResponse(repo.save(vehicle));
    }

    private Vehicle getOrThrow(UUID id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Veículo", id));
    }
}
