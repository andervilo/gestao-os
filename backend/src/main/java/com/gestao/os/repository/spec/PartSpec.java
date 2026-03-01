package com.gestao.os.repository.spec;

import com.gestao.os.model.entity.Part;
import com.gestao.os.model.enums.PartCategory;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public class PartSpec {

    public static Specification<Part> hasName(String name) {
        return (root, query, cb) -> !StringUtils.hasText(name) ? null
                : cb.like(cb.lower(root.get("name")), "%" + name.toLowerCase() + "%");
    }

    public static Specification<Part> hasCode(String code) {
        return (root, query, cb) -> !StringUtils.hasText(code) ? null
                : cb.like(cb.upper(root.get("code")), "%" + code.toUpperCase() + "%");
    }

    public static Specification<Part> hasCategory(PartCategory category) {
        return (root, query, cb) -> category == null ? null : cb.equal(root.get("category"), category);
    }

    public static Specification<Part> isActive(Boolean active) {
        return (root, query, cb) -> active == null ? null : cb.equal(root.get("active"), active);
    }

    public static Specification<Part> build(String name, String code, PartCategory category, Boolean active) {
        return Specification.where(hasName(name)).and(hasCode(code)).and(hasCategory(category)).and(isActive(active));
    }
}
