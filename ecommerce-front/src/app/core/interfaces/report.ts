export interface OverallStats {
    totalSalesAmount: number;
    totalQuantity: number;
    totalOfPurchases: number;
}

export interface TopProduct {
    _id: string;
    name: string;
    revenue: number;
    totalQuantity: number;
    productIMG?: string;
}

export interface SalesByUser {
    _id: string;
    name: string;
    email?: string;
    totalSpent: number;
    totalQuantity: number;
    totalPurchases: number;
}

export interface MonthlySale {
    _id: { year: number; month: number };
    totalRevenue: number;
    totalQuantity: number;
    totalPurchases: number;
}

export interface ReportData {
    overallStats: OverallStats;
    topProducts: TopProduct[];
    salesByUser: SalesByUser[];
    monthlySales: MonthlySale[];
}

export interface ReportResponse {
    status: string;
    message: string;
    data: ReportData;
}