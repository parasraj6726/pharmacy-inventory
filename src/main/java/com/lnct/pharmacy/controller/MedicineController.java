package com.lnct.pharmacy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.lnct.pharmacy.dto.BatchRequest;
import com.lnct.pharmacy.dto.BatchResponse;
import com.lnct.pharmacy.dto.BatchUpdateRequest;
import com.lnct.pharmacy.dto.MedicineRequest;
import com.lnct.pharmacy.dto.MedicineResponse;
import com.lnct.pharmacy.dto.MedicineUpdateRequest;
import com.lnct.pharmacy.service.InventoryAlertService;
import com.lnct.pharmacy.service.MedicineService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/medicines")
public class MedicineController {

    private final MedicineService medicineService;
    private final InventoryAlertService alertService;

    @Autowired
    public MedicineController(MedicineService medicineService, InventoryAlertService alertService) {
        this.medicineService = medicineService;
        this.alertService = alertService;
    }

    @PostMapping
    public ResponseEntity<MedicineResponse> create(@Valid @RequestBody MedicineRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(medicineService.create(request));
    }

    @GetMapping
    public List<MedicineResponse> getAll(@RequestParam(required = false) String search) {
        return medicineService.findAll(search);
    }

    @GetMapping("/low-stock")
    public List<MedicineResponse> lowStock() {
        return alertService.lowStock();
    }

    @GetMapping("/expiring")
    public List<BatchResponse> expiring(@RequestParam(required = false) Integer days) {
        return alertService.expiring(days);
    }

    @GetMapping("/{id}")
    public MedicineResponse getById(@PathVariable Long id) {
        return medicineService.findById(id);
    }

    @PutMapping("/{id}")
    public MedicineResponse update(@PathVariable Long id, @Valid @RequestBody MedicineUpdateRequest request) {
        return medicineService.update(id, request);
    }

    @PostMapping("/{id}/batches")
    public ResponseEntity<MedicineResponse> addBatch(@PathVariable Long id, @Valid @RequestBody BatchRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(medicineService.addBatch(id, request));
    }

    @PutMapping("/{id}/batches/{batchId}")
    public MedicineResponse updateBatch(@PathVariable Long id, @PathVariable Long batchId,
                                        @Valid @RequestBody BatchUpdateRequest request) {
        return medicineService.updateBatch(id, batchId, request);
    }
}
