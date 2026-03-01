package com.gestao.os.repository;

import com.gestao.os.model.entity.PartUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface PartUsageRepository extends JpaRepository<PartUsage, UUID> {

    @Query("SELECT pu FROM PartUsage pu WHERE pu.usedAt BETWEEN :from AND :to")
    List<PartUsage> findByPeriod(LocalDateTime from, LocalDateTime to);
}
