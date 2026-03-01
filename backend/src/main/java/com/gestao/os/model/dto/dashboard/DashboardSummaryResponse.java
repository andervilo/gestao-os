package com.gestao.os.model.dto.dashboard;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class DashboardSummaryResponse {
    private long openOrders;
    private long inProgressOrders;
    private long completedOrders;
    private long deliveredOrders;
    private long todayOrders;
    private long monthOrders;
    private BigDecimal monthRevenue;
    private long lowStockPartsCount;
    private List<Object> recentOrders;
}
