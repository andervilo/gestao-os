package com.gestao.os.repository.spec;

import com.gestao.os.model.entity.ServiceOrder;
import com.gestao.os.model.enums.Priority;
import com.gestao.os.model.enums.ServiceOrderStatus;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.UUID;

public class ServiceOrderSpec {

    public static Specification<ServiceOrder> hasStatus(ServiceOrderStatus status) {
        return (root, query, cb) -> status == null ? null : cb.equal(root.get("status"), status);
    }

    public static Specification<ServiceOrder> hasPriority(Priority priority) {
        return (root, query, cb) -> priority == null ? null : cb.equal(root.get("priority"), priority);
    }

    public static Specification<ServiceOrder> hasCustomer(UUID customerId) {
        return (root, query, cb) -> customerId == null ? null : cb.equal(root.get("customer").get("id"), customerId);
    }

    public static Specification<ServiceOrder> hasVehicle(UUID vehicleId) {
        return (root, query, cb) -> vehicleId == null ? null : cb.equal(root.get("vehicle").get("id"), vehicleId);
    }

    public static Specification<ServiceOrder> hasMechanic(UUID mechanicId) {
        return (root, query, cb) -> mechanicId == null ? null : cb.equal(root.get("mechanic").get("id"), mechanicId);
    }

    public static Specification<ServiceOrder> hasOrderNumber(String orderNumber) {
        return (root, query, cb) -> !StringUtils.hasText(orderNumber) ? null
                : cb.like(root.get("orderNumber"), "%" + orderNumber.toUpperCase() + "%");
    }

    public static Specification<ServiceOrder> dateFrom(LocalDateTime from) {
        return (root, query, cb) -> from == null ? null : cb.greaterThanOrEqualTo(root.get("entryDate"), from);
    }

    public static Specification<ServiceOrder> dateTo(LocalDateTime to) {
        return (root, query, cb) -> to == null ? null : cb.lessThanOrEqualTo(root.get("entryDate"), to);
    }

    public static Specification<ServiceOrder> build(ServiceOrderStatus status, Priority priority,
            UUID customerId, UUID vehicleId, UUID mechanicId, String orderNumber,
            LocalDateTime from, LocalDateTime to) {
        return Specification.where(hasStatus(status))
                .and(hasPriority(priority))
                .and(hasCustomer(customerId))
                .and(hasVehicle(vehicleId))
                .and(hasMechanic(mechanicId))
                .and(hasOrderNumber(orderNumber))
                .and(dateFrom(from))
                .and(dateTo(to));
    }
}
