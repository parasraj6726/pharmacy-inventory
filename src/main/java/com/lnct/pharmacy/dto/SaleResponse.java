package com.lnct.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.lnct.pharmacy.entity.Sale;

public record SaleResponse(
    Long id, LocalDateTime saleDate, String customerName, BigDecimal totalAmount, List<SaleItemResponse> items) {

    public static SaleResponse from(Sale s) {
        return new SaleResponse(s.getId(), s.getSaleDate(), s.getCustomerName(), s.getTotalAmount(),
            s.getItems().stream().map(SaleItemResponse::from).toList());
    }
}
