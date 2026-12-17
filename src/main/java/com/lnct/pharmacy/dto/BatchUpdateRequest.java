package com.lnct.pharmacy.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Min;

/** Both fields optional: send only what changes. */
public record BatchUpdateRequest(
    @Min(value = 0, message = "Quantity cannot be negative") Integer quantity,
    LocalDate expiryDate) {
}
