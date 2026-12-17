package com.lnct.pharmacy.dto;

import java.math.BigDecimal;

public record MedicineSalesSummary(String medicineName, int quantitySold, BigDecimal revenue) {
}
