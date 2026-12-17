package com.lnct.pharmacy.component;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.lnct.pharmacy.dto.BatchResponse;
import com.lnct.pharmacy.dto.MedicineResponse;
import com.lnct.pharmacy.entity.Batch;
import com.lnct.pharmacy.entity.Medicine;

/** Entity -> response DTO conversion. Call inside a transaction (lazy collections). */
@Component
public class MedicineMapper {

    private final ExpiryPolicy expiryPolicy;

    @Autowired
    public MedicineMapper(ExpiryPolicy expiryPolicy) {
        this.expiryPolicy = expiryPolicy;
    }

    public BatchResponse toBatchResponse(Batch b, LocalDate today) {
        Medicine m = b.getMedicine();
        return new BatchResponse(
            b.getId(), m.getId(), m.getName(), b.getBatchNumber(), b.getQuantity(), b.getExpiryDate(),
            ChronoUnit.DAYS.between(today, b.getExpiryDate()),
            expiryPolicy.statusOf(b.getExpiryDate(), today));
    }

    public MedicineResponse toResponse(Medicine m, LocalDate today) {
        List<BatchResponse> batches = m.getBatches().stream()
            .sorted(Comparator.comparing(Batch::getExpiryDate))
            .map(b -> toBatchResponse(b, today))
            .toList();
        int sellable = m.getSellableQuantity(today);
        return new MedicineResponse(
            m.getId(), m.getName(), m.getManufacturer(), m.getCategory(), m.getPrice(),
            m.getLowStockThreshold(), m.getTotalQuantity(), sellable,
            sellable <= m.getLowStockThreshold(), batches);
    }
}
