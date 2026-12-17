package com.lnct.pharmacy.component;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.lnct.pharmacy.entity.Admin;
import com.lnct.pharmacy.entity.Batch;
import com.lnct.pharmacy.entity.Medicine;
import com.lnct.pharmacy.repository.AdminRepository;
import com.lnct.pharmacy.repository.MedicineRepository;

/** Creates the default admin and (optionally) sample medicines so the demo works immediately. */
@Component
public class DemoDataSeeder implements CommandLineRunner {

    @Autowired private AdminRepository adminRepository;
    @Autowired private MedicineRepository medicineRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Value("${pharmacy.admin.username:admin}") private String adminUsername;
    @Value("${pharmacy.admin.password:admin123}") private String adminPassword;
    @Value("${pharmacy.admin.full-name:Pharmacy Admin}") private String adminName;
    @Value("${pharmacy.seed-demo-data:true}") private boolean seedDemoData;

    @Override
    public void run(String... args) {
        if (adminRepository.count() == 0) {
            Admin admin = new Admin();
            admin.setUsername(adminUsername);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setFullName(adminName);
            adminRepository.save(admin);
        }
        if (seedDemoData && medicineRepository.count() == 0) {
            LocalDate today = LocalDate.now();
            // id 1: healthy stock + one already-expired batch
            medicine("Paracetamol 500mg", "Cipla", "Analgesic", "2.50", 50,
                batch("PCM-A101", 120, today.plusDays(300)), batch("PCM-OLD7", 40, today.minusDays(10)));
            // id 2: LOW STOCK and expiring soon
            medicine("Amoxicillin 250mg", "Sun Pharma", "Antibiotic", "8.00", 20,
                batch("AMX-B220", 8, today.plusDays(20)));
            // id 3: expiring soon
            medicine("Cetirizine 10mg", "Dr. Reddy's", "Antihistamine", "3.00", 30,
                batch("CTZ-C310", 60, today.plusDays(25)));
            // id 4: healthy
            medicine("Ibuprofen 400mg", "Abbott", "Analgesic", "4.50", 40,
                batch("IBU-D404", 200, today.plusDays(400)));
            // id 5: ONLY expired stock -> every sale must be blocked
            medicine("Cough Syrup 100ml", "Himalaya", "Cough & Cold", "95.00", 10,
                batch("CSY-E500", 25, today.minusDays(5)));
        }
    }

    private Batch batch(String number, int qty, LocalDate expiry) {
        return new Batch(number, qty, expiry);
    }

    private void medicine(String name, String maker, String category, String price, int threshold, Batch... batches) {
        Medicine m = new Medicine();
        m.setName(name);
        m.setManufacturer(maker);
        m.setCategory(category);
        m.setPrice(new BigDecimal(price));
        m.setLowStockThreshold(threshold);
        for (Batch b : batches) {
            m.addBatch(b);
        }
        medicineRepository.save(m);
    }
}
