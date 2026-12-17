package com.lnct.pharmacy.dto;

import java.math.BigDecimal;

import com.lnct.pharmacy.entity.SaleDetails;

public record SaleItemResponse(
    Long medicineId, String medicineName, String batchNumber,
    int quantity, BigDecimal unitPrice, BigDecimal subtotal) {

    public static SaleItemResponse from(SaleDetails d) {
        return new SaleItemResponse(d.getMedicine().getId(), d.getMedicine().getName(),
            d.getBatch().getBatchNumber(), d.getQuantity(), d.getUnitPrice(), d.getSubtotal());
    }
}
