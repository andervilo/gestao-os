package com.gestao.os.repository.spec;

import com.gestao.os.model.entity.Customer;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public class CustomerSpec {

    public static Specification<Customer> hasName(String name) {
        return (root, query, cb) -> !StringUtils.hasText(name) ? null
                : cb.like(cb.lower(root.get("name")), "%" + name.toLowerCase() + "%");
    }

    public static Specification<Customer> hasCpfCnpj(String cpfCnpj) {
        return (root, query, cb) -> !StringUtils.hasText(cpfCnpj) ? null
                : cb.equal(root.get("cpfCnpj").get("value"), cpfCnpj.replaceAll("[^0-9]", ""));
    }

    public static Specification<Customer> hasCity(String city) {
        return (root, query, cb) -> !StringUtils.hasText(city) ? null
                : cb.like(cb.lower(root.get("endereco").get("city")), "%" + city.toLowerCase() + "%");
    }

    public static Specification<Customer> isActive(Boolean active) {
        return (root, query, cb) -> active == null ? null : cb.equal(root.get("active"), active);
    }

    public static Specification<Customer> build(String name, String cpfCnpj, String city, Boolean active) {
        return Specification.where(hasName(name))
                .and(hasCpfCnpj(cpfCnpj))
                .and(hasCity(city))
                .and(isActive(active));
    }
}
