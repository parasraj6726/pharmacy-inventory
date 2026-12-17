package com.lnct.pharmacy.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.lnct.pharmacy.entity.Medicine;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    boolean existsByNameIgnoreCase(String name);

    @Query("select distinct m from Medicine m left join fetch m.batches order by m.name")
    List<Medicine> findAllWithBatches();

    @Query("select m from Medicine m left join fetch m.batches where m.id = :id")
    Optional<Medicine> findByIdWithBatches(@Param("id") Long id);
}
