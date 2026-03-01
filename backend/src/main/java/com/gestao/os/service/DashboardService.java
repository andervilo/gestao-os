package com.gestao.os.service;

import com.gestao.os.model.dto.dashboard.DashboardSummaryResponse;
import com.gestao.os.model.enums.ServiceOrderStatus;
import com.gestao.os.repository.PartRepository;
import com.gestao.os.repository.ServiceOrderRepository;
import com.gestao.os.mapper.ServiceOrderMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final ServiceOrderRepository soRepo;
    private final PartRepository partRepo;
    private final ServiceOrderMapper mapper;

    public DashboardSummaryResponse getSummary() {
        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime endOfMonth = LocalDateTime.now();
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();

        BigDecimal revenue = soRepo.sumRevenueByPeriod(startOfMonth, endOfMonth);

        return DashboardSummaryResponse.builder()
                .openOrders(soRepo.countByStatus(ServiceOrderStatus.OPEN))
                .inProgressOrders(soRepo.countByStatus(ServiceOrderStatus.IN_PROGRESS))
                .completedOrders(soRepo.countByStatus(ServiceOrderStatus.COMPLETED))
                .deliveredOrders(soRepo.countByStatus(ServiceOrderStatus.DELIVERED))
                .todayOrders(soRepo.countByEntryDateBetween(startOfDay, endOfMonth))
                .monthOrders(soRepo.countByEntryDateBetween(startOfMonth, endOfMonth))
                .monthRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                .lowStockPartsCount(partRepo.findLowStock().size())
                .recentOrders(soRepo.findTop5ByOrderByCreatedAtDesc().stream().map(mapper::toResponse)
                        .map(r -> (Object) r).toList())
                .build();
    }
}
