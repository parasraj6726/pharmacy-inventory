package com.lnct.pharmacy.dto;

import java.math.BigDecimal;
import java.util.List;

public record MedicineResponse(
    Long id, String name, String manufacturer, String category, BigDecimal price,
    int lowStockThreshold, int totalQuantity, int sellableQuantity, boolean lowStock,
    List<BatchResponse> batches) {
}
