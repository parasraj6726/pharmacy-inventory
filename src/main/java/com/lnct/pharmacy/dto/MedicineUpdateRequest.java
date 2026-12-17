package com.lnct.pharmacy.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record MedicineUpdateRequest(
    @NotBlank(message = "Medicine name is required") String name,
    String manufacturer,
    String category,
    @NotNull(message = "Price is required") @DecimalMin(value = "0.01", message = "Price must be greater than 0") BigDecimal price,
    @NotNull(message = "Low-stock threshold is required") @Min(value = 0, message = "Low-stock threshold cannot be negative") Integer lowStockThreshold) {
}
