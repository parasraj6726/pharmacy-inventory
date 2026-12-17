package com.lnct.pharmacy.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

public record SaleRequest(
    String customerName,
    @NotEmpty(message = "A sale needs at least one item") @Valid List<SaleItemRequest> items) {
}
