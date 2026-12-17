package com.lnct.pharmacy.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lnct.pharmacy.dto.DailySalesReport;
import com.lnct.pharmacy.dto.MedicineSalesSummary;
import com.lnct.pharmacy.dto.SaleResponse;
import com.lnct.pharmacy.entity.Sale;
import com.lnct.pharmacy.entity.SaleDetails;
import com.lnct.pharmacy.repository.SaleRepository;

@Service
public class ReportService {

    private final SaleRepository saleRepository;

    @Autowired
    public ReportService(SaleRepository saleRepository) {
        this.saleRepository = saleRepository;
    }

    @Transactional(readOnly = true)
    public DailySalesReport dailySales(LocalDate date) {
        LocalDate day = date == null ? LocalDate.now() : date;
        List<Sale> sales = saleRepository.findWithItemsBetween(day.atStartOfDay(), day.plusDays(1).atStartOfDay());

        BigDecimal revenue = BigDecimal.ZERO;
        Map<String, Integer> qtyByMedicine = new LinkedHashMap<>();
        Map<String, BigDecimal> revenueByMedicine = new LinkedHashMap<>();
        for (Sale sale : sales) {
            revenue = revenue.add(sale.getTotalAmount());
            for (SaleDetails d : sale.getItems()) {
                String name = d.getMedicine().getName();
                qtyByMedicine.merge(name, d.getQuantity(), Integer::sum);
                revenueByMedicine.merge(name, d.getSubtotal(), BigDecimal::add);
            }
        }
        List<MedicineSalesSummary> byMedicine = qtyByMedicine.entrySet().stream()
            .map(e -> new MedicineSalesSummary(e.getKey(), e.getValue(), revenueByMedicine.get(e.getKey())))
            .toList();
        int itemsSold = qtyByMedicine.values().stream().mapToInt(Integer::intValue).sum();

        return new DailySalesReport(day, sales.size(), itemsSold, revenue, byMedicine,
            sales.stream().map(SaleResponse::from).toList());
    }
}
