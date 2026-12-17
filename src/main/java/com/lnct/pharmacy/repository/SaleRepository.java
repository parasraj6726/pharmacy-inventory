package com.lnct.pharmacy.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.lnct.pharmacy.entity.Sale;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {

    @Query("select distinct s from Sale s left join fetch s.items i left join fetch i.medicine left join fetch i.batch "
         + "where s.saleDate >= :start and s.saleDate < :end order by s.saleDate")
    List<Sale> findWithItemsBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
