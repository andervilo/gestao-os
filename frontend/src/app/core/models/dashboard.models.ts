export interface DashboardSummary {
    openOrders: number;
    inProgressOrders: number;
    completedOrders: number;
    deliveredOrders: number;
    todayOrders: number;
    monthOrders: number;
    monthRevenue: number;
    lowStockPartsCount: number;
    recentOrders: any[];
}
