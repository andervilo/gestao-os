package com.gestao.os.repository;

import com.gestao.os.model.entity.ServiceOrder;
import com.gestao.os.model.enums.ServiceOrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface ServiceOrderRepository extends JpaRepository<ServiceOrder, UUID>,
                JpaSpecificationExecutor<ServiceOrder> {

        long countByStatus(ServiceOrderStatus status);

        long countByEntryDateBetween(LocalDateTime from, LocalDateTime to);

        @Query("SELECT COALESCE(SUM(so.totalAmount), 0) FROM ServiceOrder so " +
                        "WHERE so.status = 'DELIVERED' AND so.deliveryDate BETWEEN :from AND :to")
        java.math.BigDecimal sumRevenueByPeriod(LocalDateTime from, LocalDateTime to);

        List<ServiceOrder> findTop5ByOrderByCreatedAtDesc();

        @Query(value = "SELECT nextval('service_order_seq')", nativeQuery = true)
        Long nextSequenceValue();
}
