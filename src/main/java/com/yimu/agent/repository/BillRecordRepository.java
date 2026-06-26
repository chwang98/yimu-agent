package com.yimu.agent.repository;

import com.yimu.agent.entity.BillRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BillRecordRepository extends JpaRepository<BillRecord, Long> {
    Page<BillRecord> findByUserIdOrderByDateDesc(Long userId, Pageable pageable);

    Optional<BillRecord> findByUserIdAndDateAndRemark(Long userId, LocalDate date, String remark);

    List<BillRecord> findByUserIdAndDateBetweenOrderByDateDesc(Long userId, LocalDate start, LocalDate end);
}
