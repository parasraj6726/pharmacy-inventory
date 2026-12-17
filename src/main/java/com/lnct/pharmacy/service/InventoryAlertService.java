package com.lnct.pharmacy.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lnct.pharmacy.component.ExpiryPolicy;
import com.lnct.pharmacy.component.MedicineMapper;
import com.lnct.pharmacy.dto.BatchResponse;
import com.lnct.pharmacy.dto.MedicineResponse;
import com.lnct.pharmacy.exception.BusinessException;
import com.lnct.pharmacy.repository.BatchRepository;
import com.lnct.pharmacy.repository.MedicineRepository;

/** Low-stock and expiry alerts. */
@Service
public class InventoryAlertService {

    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;
    private final MedicineMapper mapper;
    private final ExpiryPolicy expiryPolicy;

    @Autowired
    public InventoryAlertService(MedicineRepository medicineRepository, BatchRepository batchRepository,
                                 MedicineMapper mapper, ExpiryPolicy expiryPolicy) {
        this.medicineRepository = medicineRepository;
        this.batchRepository = batchRepository;
        this.mapper = mapper;
        this.expiryPolicy = expiryPolicy;
    }

    /** Medicines whose sellable (non-expired) stock is at or below their threshold. */
    @Transactional(readOnly = true)
    public List<MedicineResponse> lowStock() {
        LocalDate today = LocalDate.now();
        return medicineRepository.findAllWithBatches().stream()
            .filter(m -> m.getSellableQuantity(today) <= m.getLowStockThreshold())
            .map(m -> mapper.toResponse(m, today))
            .toList();
    }

    /** Batches with stock that expire within {@code days} days (default from config), plus already expired ones. */
    @Transactional(readOnly = true)
    public List<BatchResponse> expiring(Integer days) {
        int window = days == null ? expiryPolicy.getWarningDays() : days;
        if (window < 0) {
            throw new BusinessException("days cannot be negative");
        }
        LocalDate today = LocalDate.now();
        return batchRepository.findExpiringUntil(today.plusDays(window)).stream()
            .map(b -> mapper.toBatchResponse(b, today))
            .toList();
    }
}
