package com.gestao.os.repository.spec;

import com.gestao.os.model.entity.Service;
import com.gestao.os.model.enums.ServiceCategory;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public class ServiceSpec {

    public static Specification<Service> hasName(String name) {
        return (root, query, cb) -> !StringUtils.hasText(name) ? null
                : cb.like(cb.lower(root.get("name")), "%" + name.toLowerCase() + "%");
    }

    public static Specification<Service> hasCategory(ServiceCategory category) {
        return (root, query, cb) -> category == null ? null : cb.equal(root.get("category"), category);
    }

    public static Specification<Service> isActive(Boolean active) {
        return (root, query, cb) -> active == null ? null : cb.equal(root.get("active"), active);
    }

    public static Specification<Service> build(String name, ServiceCategory category, Boolean active) {
        return Specification.where(hasName(name)).and(hasCategory(category)).and(isActive(active));
    }
}
