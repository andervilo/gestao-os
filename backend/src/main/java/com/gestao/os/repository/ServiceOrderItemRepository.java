package com.gestao.os.repository;

import com.gestao.os.model.entity.ServiceOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ServiceOrderItemRepository extends JpaRepository<ServiceOrderItem, UUID> {
}
