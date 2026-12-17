package com.lnct.pharmacy.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lnct.pharmacy.dto.SaleItemRequest;
import com.lnct.pharmacy.dto.SaleRequest;
import com.lnct.pharmacy.dto.SaleResponse;
import com.lnct.pharmacy.entity.Batch;
import com.lnct.pharmacy.entity.Medicine;
import com.lnct.pharmacy.entity.Sale;
import com.lnct.pharmacy.entity.SaleDetails;
import com.lnct.pharmacy.exception.BusinessException;
import com.lnct.pharmacy.exception.ExpiredMedicineException;
import com.lnct.pharmacy.exception.InsufficientStockException;
import com.lnct.pharmacy.exception.ResourceNotFoundException;
import com.lnct.pharmacy.repository.BatchRepository;
import com.lnct.pharmacy.repository.MedicineRepository;
import com.lnct.pharmacy.repository.SaleRepository;

@Service
public class SaleService {

    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;
    private final SaleRepository saleRepository;

    @Autowired
    public SaleService(MedicineRepository medicineRepository, BatchRepository batchRepository,
                       SaleRepository saleRepository) {
        this.medicineRepository = medicineRepository;
        this.batchRepository = batchRepository;
        this.saleRepository = saleRepository;
    }

    /**
     * Records a sale. Stock is taken from non-expired batches, earliest expiry first (FEFO),
     * and reduced automatically. Expired stock is never sold. If any line fails, nothing is saved.
     */
    @Transactional
    public SaleResponse createSale(SaleRequest request) {
        LocalDate today = LocalDate.now();
        Sale sale = new Sale();
        sale.setSaleDate(LocalDateTime.now());
        sale.setCustomerName(request.customerName() == null || request.customerName().isBlank()
            ? "Walk-in" : request.customerName().trim());
        BigDecimal total = BigDecimal.ZERO;

        for (SaleItemRequest item : request.items()) {
            if (item.quantity() == null || item.quantity() <= 0) {
                throw new BusinessException("Quantity must be at least 1");
            }
            Medicine medicine = medicineRepository.findById(item.medicineId())
                .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id " + item.medicineId()));

            List<Batch> batches = batchRepository.findSellableBatchesForUpdate(medicine.getId(), today);
            int available = batches.stream().mapToInt(Batch::getQuantity).sum();

            if (available < item.quantity()) {
                long expiredUnits = batchRepository.sumExpiredQuantity(medicine.getId(), today);
                if (available == 0 && expiredUnits > 0) {
                    throw new ExpiredMedicineException("Sale blocked: all stock of " + medicine.getName()
                        + " is expired (" + expiredUnits + " units). Expired medicines cannot be sold.");
                }
                throw new InsufficientStockException("Insufficient stock for " + medicine.getName()
                    + ": requested " + item.quantity() + ", available " + available
                    + (expiredUnits > 0 ? " (" + expiredUnits + " expired units are excluded)" : ""));
            }

            int remaining = item.quantity();
            for (Batch batch : batches) {
                if (remaining == 0) {
                    break;
                }
                int take = Math.min(batch.getQuantity(), remaining);
                batch.setQuantity(batch.getQuantity() - take);   // automatic stock reduction
                remaining -= take;
                SaleDetails line = new SaleDetails(medicine, batch, take, medicine.getPrice());
                sale.addItem(line);
                total = total.add(line.getSubtotal());
            }
        }
        sale.setTotalAmount(total);
        saleRepository.save(sale);
        return SaleResponse.from(sale);
    }

    @Transactional(readOnly = true)
    public SaleResponse findById(Long id) {
        Sale sale = saleRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Sale not found with id " + id));
        return SaleResponse.from(sale);
    }
}
