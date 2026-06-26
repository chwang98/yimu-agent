package com.yimu.agent.repository;

import com.yimu.agent.entity.ImportLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ImportLogRepository extends JpaRepository<ImportLog, Long> {
    List<ImportLog> findByUserIdOrderByImportedAtDesc(Long userId);
}
