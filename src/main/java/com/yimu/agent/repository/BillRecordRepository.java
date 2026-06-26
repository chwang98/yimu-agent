package com.yimu.agent.repository;

import com.yimu.agent.entity.BillRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BillRecordRepository extends JpaRepository<BillRecord, Long> {
    Page<BillRecord> findByUserIdOrderByDateDesc(Long userId, Pageable pageable);

    Optional<BillRecord> findByUserIdAndDateAndRemark(Long userId, LocalDate date, String remark);

    List<BillRecord> findByUserIdAndDateBetweenOrderByDateDesc(Long userId, LocalDate start, LocalDate end);

    @Query("SELECT COALESCE(SUM(b.amount), 0) FROM BillRecord b WHERE b.userId = :userId AND b.type = :type AND b.date BETWEEN :start AND :end")
    BigDecimal sumAmountByUserIdAndTypeAndDateBetween(@Param("userId") Long userId, @Param("type") String type, @Param("start") LocalDate start, @Param("end") LocalDate end);
}
