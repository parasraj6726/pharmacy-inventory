package com.lnct.pharmacy.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BatchRequest(
    @NotBlank(message = "Batch number is required") String batchNumber,
    @NotNull(message = "Quantity is required") @Min(value = 1, message = "Quantity must be at least 1") Integer quantity,
    @NotNull(message = "Expiry date is required (yyyy-MM-dd)") LocalDate expiryDate) {
}
