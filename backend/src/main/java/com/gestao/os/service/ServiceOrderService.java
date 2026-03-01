package com.gestao.os.service;

import com.gestao.os.exception.custom.*;
import com.gestao.os.mapper.ServiceOrderMapper;
import com.gestao.os.model.dto.serviceorder.*;
import com.gestao.os.model.entity.*;
import com.gestao.os.model.enums.ServiceOrderItemStatus;
import com.gestao.os.model.enums.ServiceOrderStatus;
import com.gestao.os.model.enums.Priority;
import com.gestao.os.repository.*;
import com.gestao.os.repository.spec.ServiceOrderSpec;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ServiceOrderService {

    private final ServiceOrderRepository soRepo;
    private final ServiceOrderItemRepository itemRepo;
    private final PartUsageRepository partUsageRepo;
    private final CustomerRepository customerRepo;
    private final VehicleRepository vehicleRepo;
    private final UserRepository userRepo;
    private final ServiceRepository serviceRepo;
    private final PartRepository partRepo;
    private final ServiceOrderMapper mapper;

    // --- Transition rules: which statuses can follow each status ---
    private static final Map<ServiceOrderStatus, Set<ServiceOrderStatus>> ALLOWED_TRANSITIONS = Map.of(
            ServiceOrderStatus.OPEN, EnumSet.of(ServiceOrderStatus.AWAITING_APPROVAL, ServiceOrderStatus.CANCELLED),
            ServiceOrderStatus.AWAITING_APPROVAL, EnumSet.of(ServiceOrderStatus.APPROVED, ServiceOrderStatus.CANCELLED),
            ServiceOrderStatus.APPROVED, EnumSet.of(ServiceOrderStatus.IN_PROGRESS, ServiceOrderStatus.CANCELLED),
            ServiceOrderStatus.IN_PROGRESS, EnumSet.of(ServiceOrderStatus.AWAITING_PARTS, ServiceOrderStatus.COMPLETED),
            ServiceOrderStatus.AWAITING_PARTS, EnumSet.of(ServiceOrderStatus.IN_PROGRESS, ServiceOrderStatus.CANCELLED),
            ServiceOrderStatus.COMPLETED, EnumSet.of(ServiceOrderStatus.DELIVERED, ServiceOrderStatus.CANCELLED),
            ServiceOrderStatus.DELIVERED, EnumSet.noneOf(ServiceOrderStatus.class),
            ServiceOrderStatus.CANCELLED, EnumSet.noneOf(ServiceOrderStatus.class));

    public Page<ServiceOrderResponse> list(ServiceOrderStatus status, Priority priority,
            UUID customerId, UUID vehicleId, UUID mechanicId, String orderNumber,
            LocalDateTime dateFrom, LocalDateTime dateTo, Pageable pageable) {
        return soRepo.findAll(
                ServiceOrderSpec.build(status, priority, customerId, vehicleId, mechanicId, orderNumber, dateFrom,
                        dateTo),
                pageable).map(mapper::toResponse);
    }

    public ServiceOrderResponse findById(UUID id) {
        return mapper.toResponse(getOrThrow(id));
    }

    @Transactional
    public ServiceOrderResponse create(ServiceOrderRequest request) {
        Customer customer = customerRepo.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.getCustomerId()));
        Vehicle vehicle = vehicleRepo.findById(request.getVehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Veículo", request.getVehicleId()));
        User createdBy = getCurrentUser();
        User mechanic = request.getMechanicId() != null ? userRepo.findById(request.getMechanicId()).orElse(null)
                : null;

        Long seq = soRepo.nextSequenceValue();
        String orderNumber = "OS-" + LocalDate.now().format(java.time.format.DateTimeFormatter.BASIC_ISO_DATE)
                + "-" + String.format("%05d", seq);

        ServiceOrder so = ServiceOrder.builder()
                .orderNumber(orderNumber)
                .customer(customer)
                .vehicle(vehicle)
                .mechanic(mechanic)
                .createdBy(createdBy)
                .entryMileage(request.getEntryMileage())
                .customerComplaint(request.getCustomerComplaint())
                .technicalDiagnosis(request.getTechnicalDiagnosis())
                .priority(request.getPriority() != null ? request.getPriority() : Priority.MEDIUM)
                .estimatedCompletionDate(request.getEstimatedCompletionDate())
                .discountPercent(request.getDiscountPercent() != null ? request.getDiscountPercent() : BigDecimal.ZERO)
                .internalNotes(request.getInternalNotes())
                .build();
        return mapper.toResponse(soRepo.save(so));
    }

    @Transactional
    public ServiceOrderResponse update(UUID id, ServiceOrderRequest request) {
        ServiceOrder so = getOrThrow(id);
        if (request.getMechanicId() != null) {
            so.setMechanic(userRepo.findById(request.getMechanicId()).orElse(null));
        }
        so.setCustomerComplaint(request.getCustomerComplaint());
        so.setTechnicalDiagnosis(request.getTechnicalDiagnosis());
        so.setEstimatedCompletionDate(request.getEstimatedCompletionDate());
        so.setInternalNotes(request.getInternalNotes());
        if (request.getPriority() != null)
            so.setPriority(request.getPriority());
        if (request.getDiscountPercent() != null)
            so.setDiscountPercent(request.getDiscountPercent());
        recalculateTotals(so);
        return mapper.toResponse(soRepo.save(so));
    }

    @Transactional
    public ServiceOrderResponse updateStatus(UUID id, StatusTransitionRequest request) {
        ServiceOrder so = getOrThrow(id);
        ServiceOrderStatus newStatus = request.getStatus();
        Set<ServiceOrderStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(so.getStatus(),
                EnumSet.noneOf(ServiceOrderStatus.class));
        if (!allowed.contains(newStatus)) {
            throw new InvalidStatusTransitionException(so.getStatus(), newStatus);
        }
        if (newStatus == ServiceOrderStatus.COMPLETED)
            so.setCompletionDate(LocalDateTime.now());
        if (newStatus == ServiceOrderStatus.DELIVERED)
            so.setDeliveryDate(LocalDateTime.now());
        so.setStatus(newStatus);
        return mapper.toResponse(soRepo.save(so));
    }

    @Transactional
    public ServiceOrderResponse addItem(UUID soId, ServiceOrderItemRequest request) {
        ServiceOrder so = getOrThrow(soId);
        com.gestao.os.model.entity.Service service = serviceRepo.findById(request.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Serviço", request.getServiceId()));
        User mechanic = request.getMechanicId() != null ? userRepo.findById(request.getMechanicId()).orElse(null)
                : null;

        BigDecimal discount = request.getDiscount() != null ? request.getDiscount() : BigDecimal.ZERO;
        BigDecimal totalPrice = request.getUnitPrice()
                .multiply(BigDecimal.valueOf(request.getQuantity()))
                .multiply(BigDecimal.ONE.subtract(discount.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP)));

        ServiceOrderItem item = ServiceOrderItem.builder()
                .serviceOrder(so)
                .service(service)
                .mechanic(mechanic)
                .description(request.getDescription())
                .quantity(request.getQuantity())
                .unitPrice(request.getUnitPrice())
                .discount(discount)
                .totalPrice(totalPrice)
                .build();
        so.getItems().add(item);
        recalculateTotals(so);
        return mapper.toResponse(soRepo.save(so));
    }

    @Transactional
    public ServiceOrderResponse removeItem(UUID soId, UUID itemId) {
        ServiceOrder so = getOrThrow(soId);
        so.getItems().removeIf(i -> i.getId().equals(itemId));
        recalculateTotals(so);
        return mapper.toResponse(soRepo.save(so));
    }

    @Transactional
    public ServiceOrderResponse updateItemStatus(UUID soId, UUID itemId, ServiceOrderItemStatus newStatus) {
        ServiceOrder so = getOrThrow(soId);
        ServiceOrderItem item = so.getItems().stream()
                .filter(i -> i.getId().equals(itemId)).findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Item de serviço", itemId));
        item.setStatus(newStatus);
        if (newStatus == ServiceOrderItemStatus.IN_PROGRESS && item.getStartedAt() == null)
            item.setStartedAt(LocalDateTime.now());
        if (newStatus == ServiceOrderItemStatus.COMPLETED)
            item.setCompletedAt(LocalDateTime.now());
        return mapper.toResponse(soRepo.save(so));
    }

    @Transactional
    public ServiceOrderResponse addPart(UUID soId, PartUsageRequest request) {
        ServiceOrder so = getOrThrow(soId);
        Part part = partRepo.findById(request.getPartId())
                .orElseThrow(() -> new ResourceNotFoundException("Peça", request.getPartId()));
        if (part.getStockQuantity() < request.getQuantity()) {
            throw new InsufficientStockException(part.getName(), part.getStockQuantity(), request.getQuantity());
        }
        part.setStockQuantity(part.getStockQuantity() - request.getQuantity());
        partRepo.save(part);

        BigDecimal totalPrice = part.getSalePrice().multiply(BigDecimal.valueOf(request.getQuantity()));
        PartUsage usage = PartUsage.builder()
                .serviceOrder(so)
                .part(part)
                .quantity(request.getQuantity())
                .unitPrice(part.getSalePrice())
                .totalPrice(totalPrice)
                .build();
        so.getPartUsages().add(usage);
        recalculateTotals(so);
        return mapper.toResponse(soRepo.save(so));
    }

    @Transactional
    public ServiceOrderResponse removePart(UUID soId, UUID usageId) {
        ServiceOrder so = getOrThrow(soId);
        PartUsage usage = so.getPartUsages().stream()
                .filter(u -> u.getId().equals(usageId)).findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Uso de peça", usageId));
        // Restore stock
        Part part = usage.getPart();
        part.setStockQuantity(part.getStockQuantity() + usage.getQuantity());
        partRepo.save(part);
        so.getPartUsages().removeIf(u -> u.getId().equals(usageId));
        recalculateTotals(so);
        return mapper.toResponse(soRepo.save(so));
    }

    private void recalculateTotals(ServiceOrder so) {
        BigDecimal labor = so.getItems().stream()
                .map(ServiceOrderItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal parts = so.getPartUsages().stream()
                .map(PartUsage::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotal = labor.add(parts);
        BigDecimal discount = subtotal.multiply(so.getDiscountPercent())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        so.setLaborTotal(labor);
        so.setPartsTotal(parts);
        so.setTotalAmount(subtotal.subtract(discount));
    }

    private ServiceOrder getOrThrow(UUID id) {
        return soRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Ordem de Serviço", id));
    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        return userRepo.findByEmailValue(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário autenticado não encontrado"));
    }
}
