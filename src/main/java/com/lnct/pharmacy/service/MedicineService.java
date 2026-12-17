package com.lnct.pharmacy.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lnct.pharmacy.component.MedicineMapper;
import com.lnct.pharmacy.dto.BatchRequest;
import com.lnct.pharmacy.dto.BatchUpdateRequest;
import com.lnct.pharmacy.dto.MedicineRequest;
import com.lnct.pharmacy.dto.MedicineResponse;
import com.lnct.pharmacy.dto.MedicineUpdateRequest;
import com.lnct.pharmacy.entity.Batch;
import com.lnct.pharmacy.entity.Medicine;
import com.lnct.pharmacy.exception.BusinessException;
import com.lnct.pharmacy.exception.ResourceNotFoundException;
import com.lnct.pharmacy.repository.BatchRepository;
import com.lnct.pharmacy.repository.MedicineRepository;

@Service
public class MedicineService {

    private static final int DEFAULT_LOW_STOCK_THRESHOLD = 10;

    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;
    private final MedicineMapper mapper;

    @Autowired
    public MedicineService(MedicineRepository medicineRepository, BatchRepository batchRepository, MedicineMapper mapper) {
        this.medicineRepository = medicineRepository;
        this.batchRepository = batchRepository;
        this.mapper = mapper;
    }

    @Transactional
    public MedicineResponse create(MedicineRequest req) {
        if (medicineRepository.existsByNameIgnoreCase(req.name().trim())) {
            throw new BusinessException("Medicine already exists: " + req.name(), HttpStatus.CONFLICT);
        }
        Medicine m = new Medicine();
        m.setName(req.name().trim());
        m.setManufacturer(req.manufacturer());
        m.setCategory(req.category());
        m.setPrice(req.price());
        m.setLowStockThreshold(req.lowStockThreshold() == null ? DEFAULT_LOW_STOCK_THRESHOLD : req.lowStockThreshold());
        if (req.batch() != null) {
            m.addBatch(new Batch(req.batch().batchNumber().trim(), req.batch().quantity(), req.batch().expiryDate()));
        }
        medicineRepository.saveAndFlush(m);
        return mapper.toResponse(m, LocalDate.now());
    }

    @Transactional(readOnly = true)
    public List<MedicineResponse> findAll(String search) {
        LocalDate today = LocalDate.now();
        String term = search == null ? "" : search.trim().toLowerCase();
        return medicineRepository.findAllWithBatches().stream()
            .filter(m -> term.isEmpty() || m.getName().toLowerCase().contains(term)
                || (m.getCategory() != null && m.getCategory().toLowerCase().contains(term)))
            .map(m -> mapper.toResponse(m, today))
            .toList();
    }

    @Transactional(readOnly = true)
    public MedicineResponse findById(Long id) {
        return mapper.toResponse(load(id), LocalDate.now());
    }

    @Transactional
    public MedicineResponse update(Long id, MedicineUpdateRequest req) {
        Medicine m = load(id);
        String newName = req.name().trim();
        if (!m.getName().equalsIgnoreCase(newName) && medicineRepository.existsByNameIgnoreCase(newName)) {
            throw new BusinessException("Another medicine already uses the name: " + newName, HttpStatus.CONFLICT);
        }
        m.setName(newName);
        m.setManufacturer(req.manufacturer());
        m.setCategory(req.category());
        m.setPrice(req.price());
        m.setLowStockThreshold(req.lowStockThreshold());
        medicineRepository.saveAndFlush(m);
        return mapper.toResponse(m, LocalDate.now());
    }

    /** Receive new stock as a new batch. */
    @Transactional
    public MedicineResponse addBatch(Long medicineId, BatchRequest req) {
        Medicine m = load(medicineId);
        String number = req.batchNumber().trim();
        if (batchRepository.existsByMedicineIdAndBatchNumberIgnoreCase(medicineId, number)) {
            throw new BusinessException("Batch " + number + " already exists for " + m.getName()
                + ". Use PUT /api/medicines/" + medicineId + "/batches/{batchId} to change it.", HttpStatus.CONFLICT);
        }
        Batch b = new Batch(number, req.quantity(), req.expiryDate());
        m.addBatch(b);
        batchRepository.saveAndFlush(b);
        return mapper.toResponse(m, LocalDate.now());
    }

    /** Correct a batch's quantity and/or expiry date. */
    @Transactional
    public MedicineResponse updateBatch(Long medicineId, Long batchId, BatchUpdateRequest req) {
        Batch b = batchRepository.findByIdAndMedicineId(batchId, medicineId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Batch " + batchId + " not found for medicine " + medicineId));
        if (req.quantity() == null && req.expiryDate() == null) {
            throw new BusinessException("Send quantity and/or expiryDate to update");
        }
        if (req.quantity() != null) {
            b.setQuantity(req.quantity());
        }
        if (req.expiryDate() != null) {
            b.setExpiryDate(req.expiryDate());
        }
        batchRepository.saveAndFlush(b);
        return mapper.toResponse(load(medicineId), LocalDate.now());
    }

    private Medicine load(Long id) {
        return medicineRepository.findByIdWithBatches(id)
            .orElseThrow(() -> new ResourceNotFoundException("Medicine not found with id " + id));
    }
}
