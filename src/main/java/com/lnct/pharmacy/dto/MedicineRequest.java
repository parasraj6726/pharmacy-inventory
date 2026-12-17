package com.lnct.pharmacy.dto;

import java.math.BigDecimal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** Create a medicine, optionally with its first batch. */
public record MedicineRequest(
    @NotBlank(message = "Medicine name is required") String name,
    String manufacturer,
    String category,
    @NotNull(message = "Price is required") @DecimalMin(value = "0.01", message = "Price must be greater than 0") BigDecimal price,
    @Min(value = 0, message = "Low-stock threshold cannot be negative") Integer lowStockThreshold,
    @Valid BatchRequest batch) {
}
