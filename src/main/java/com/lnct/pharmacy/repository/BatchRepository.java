package com.lnct.pharmacy.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.lnct.pharmacy.entity.Batch;

import jakarta.persistence.LockModeType;

@Repository
public interface BatchRepository extends JpaRepository<Batch, Long> {

    boolean existsByMedicineIdAndBatchNumberIgnoreCase(Long medicineId, String batchNumber);

    Optional<Batch> findByIdAndMedicineId(Long id, Long medicineId);

    /** Non-expired batches with stock, earliest expiry first (FEFO). Row-locked so two sales cannot oversell. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Batch b where b.medicine.id = :medicineId and b.quantity > 0 "
         + "and b.expiryDate >= :today order by b.expiryDate asc")
    List<Batch> findSellableBatchesForUpdate(@Param("medicineId") Long medicineId, @Param("today") LocalDate today);

    @Query("select coalesce(sum(b.quantity), 0L) from Batch b where b.medicine.id = :medicineId and b.expiryDate < :today")
    Long sumExpiredQuantity(@Param("medicineId") Long medicineId, @Param("today") LocalDate today);

    /** Batches that still hold stock and expire on/before the limit (includes already expired ones). */
    @Query("select b from Batch b join fetch b.medicine where b.quantity > 0 and b.expiryDate <= :limit "
         + "order by b.expiryDate asc")
    List<Batch> findExpiringUntil(@Param("limit") LocalDate limit);
}
