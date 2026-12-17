package com.lnct.pharmacy.dto;

import java.time.LocalDate;

/** status = EXPIRED | EXPIRING_SOON | OK ; daysToExpiry is negative once expired. */
public record BatchResponse(
    Long id, Long medicineId, String medicineName, String batchNumber,
    int quantity, LocalDate expiryDate, long daysToExpiry, String status) {
}
