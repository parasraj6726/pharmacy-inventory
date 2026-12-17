package com.lnct.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DailySalesReport(
    LocalDate date, int totalTransactions, int totalItemsSold, BigDecimal totalRevenue,
    List<MedicineSalesSummary> byMedicine, List<SaleResponse> sales) {
}
