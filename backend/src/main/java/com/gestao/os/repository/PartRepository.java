package com.gestao.os.repository;

import com.gestao.os.model.entity.Part;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PartRepository extends JpaRepository<Part, UUID>, JpaSpecificationExecutor<Part> {
    boolean existsByCode(String code);

    boolean existsByCodeAndIdNot(String code, UUID id);

    @Query("SELECT p FROM Part p WHERE p.stockQuantity <= p.minStockLevel AND p.active = true")
    List<Part> findLowStock();
}
