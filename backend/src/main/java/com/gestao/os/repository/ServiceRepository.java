package com.gestao.os.repository;

import com.gestao.os.model.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ServiceRepository extends JpaRepository<Service, UUID>, JpaSpecificationExecutor<Service> {
    boolean existsByCode(String code);

    boolean existsByCodeAndIdNot(String code, UUID id);
}
