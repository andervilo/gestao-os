package com.gestao.os.repository.spec;

import com.gestao.os.model.entity.Vehicle;
import com.gestao.os.model.enums.FuelType;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.UUID;

public class VehicleSpec {

    public static Specification<Vehicle> hasCustomer(UUID customerId) {
        return (root, query, cb) -> customerId == null ? null : cb.equal(root.get("customer").get("id"), customerId);
    }

    public static Specification<Vehicle> hasLicensePlate(String plate) {
        return (root, query, cb) -> !StringUtils.hasText(plate) ? null
                : cb.like(cb.upper(root.get("licensePlate").get("value")), "%" + plate.toUpperCase() + "%");
    }

    public static Specification<Vehicle> hasBrand(String brand) {
        return (root, query, cb) -> !StringUtils.hasText(brand) ? null
                : cb.like(cb.lower(root.get("brand")), "%" + brand.toLowerCase() + "%");
    }

    public static Specification<Vehicle> hasModel(String model) {
        return (root, query, cb) -> !StringUtils.hasText(model) ? null
                : cb.like(cb.lower(root.get("model")), "%" + model.toLowerCase() + "%");
    }

    public static Specification<Vehicle> hasFuelType(FuelType fuelType) {
        return (root, query, cb) -> fuelType == null ? null : cb.equal(root.get("fuelType"), fuelType);
    }

    public static Specification<Vehicle> isActive(Boolean active) {
        return (root, query, cb) -> active == null ? null : cb.equal(root.get("active"), active);
    }

    public static Specification<Vehicle> build(UUID customerId, String plate, String brand,
            String model, FuelType fuelType, Boolean active) {
        return Specification.where(hasCustomer(customerId))
                .and(hasLicensePlate(plate))
                .and(hasBrand(brand))
                .and(hasModel(model))
                .and(hasFuelType(fuelType))
                .and(isActive(active));
    }
}
