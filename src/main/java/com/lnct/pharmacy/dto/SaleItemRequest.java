package com.lnct.pharmacy.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record SaleItemRequest(
    @NotNull(message = "medicineId is required") Long medicineId,
    @NotNull(message = "quantity is required") @Min(value = 1, message = "Quantity must be at least 1") Integer quantity) {
}
