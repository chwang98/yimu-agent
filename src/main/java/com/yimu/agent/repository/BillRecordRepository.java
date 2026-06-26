package com.yimu.agent.repository;

import com.yimu.agent.entity.BillRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BillRecordRepository extends JpaRepository<BillRecord, Long>, JpaSpecificationExecutor<BillRecord> {
    Page<BillRecord> findByUserIdOrderByDateDesc(Long userId, Pageable pageable);

    Optional<BillRecord> findByUserIdAndDateAndRemark(Long userId, LocalDate date, String remark);

    List<BillRecord> findByUserIdAndDateBetweenOrderByDateDesc(Long userId, LocalDate start, LocalDate end);

    @Query("SELECT COALESCE(SUM(b.amount), 0) FROM BillRecord b WHERE b.userId = :userId AND b.type = :type AND b.date BETWEEN :start AND :end")
    BigDecimal sumAmountByUserIdAndTypeAndDateBetween(@Param("userId") Long userId, @Param("type") String type, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 按类别统计支出
    @Query("SELECT b.category, COALESCE(SUM(b.amount), 0) FROM BillRecord b WHERE b.userId = :userId AND b.type = '支出' AND b.date BETWEEN :start AND :end GROUP BY b.category ORDER BY SUM(b.amount) DESC")
    List<Object[]> sumByCategory(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 按账户统计支出
    @Query("SELECT b.account, COALESCE(SUM(b.amount), 0) FROM BillRecord b WHERE b.userId = :userId AND b.type = '支出' AND b.date BETWEEN :start AND :end GROUP BY b.account ORDER BY SUM(b.amount) DESC")
    List<Object[]> sumByAccount(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 按标签统计支出
    @Query("SELECT b.tags, COALESCE(SUM(b.amount), 0) FROM BillRecord b WHERE b.userId = :userId AND b.type = '支出' AND b.tags IS NOT NULL AND b.date BETWEEN :start AND :end GROUP BY b.tags ORDER BY SUM(b.amount) DESC")
    List<Object[]> sumByTag(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 按月份统计
    @Query("SELECT FUNCTION('DATE_FORMAT', b.date, '%Y-%m'), b.type, COALESCE(SUM(b.amount), 0) FROM BillRecord b WHERE b.userId = :userId AND b.date BETWEEN :start AND :end GROUP BY FUNCTION('DATE_FORMAT', b.date, '%Y-%m'), b.type ORDER BY FUNCTION('DATE_FORMAT', b.date, '%Y-%m')")
    List<Object[]> sumByMonth(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 每日趋势
    @Query("SELECT b.date, b.type, COALESCE(SUM(b.amount), 0) FROM BillRecord b WHERE b.userId = :userId AND b.date BETWEEN :start AND :end GROUP BY b.date, b.type ORDER BY b.date")
    List<Object[]> sumByDay(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 退款统计
    @Query("SELECT COALESCE(SUM(b.refund), 0), COUNT(b) FROM BillRecord b WHERE b.userId = :userId AND b.refund > 0 AND b.date BETWEEN :start AND :end")
    Object[] refundStats(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 按类别统计退款
    @Query("SELECT b.category, COALESCE(SUM(b.refund), 0) FROM BillRecord b WHERE b.userId = :userId AND b.refund > 0 AND b.date BETWEEN :start AND :end GROUP BY b.category ORDER BY SUM(b.refund) DESC")
    List<Object[]> refundByCategory(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 报销汇总
    @Query("SELECT b.reimbursementAccount, COALESCE(SUM(b.reimbursementAmount), 0), COUNT(b) FROM BillRecord b WHERE b.userId = :userId AND b.reimbursementAccount IS NOT NULL GROUP BY b.reimbursementAccount")
    List<Object[]> reimbursementStats(@Param("userId") Long userId);

    // 优惠统计
    @Query("SELECT COALESCE(SUM(b.discount), 0), COUNT(b) FROM BillRecord b WHERE b.userId = :userId AND b.discount > 0 AND b.date BETWEEN :start AND :end")
    Object[] discountStats(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    // 最大单笔支出
    @Query("SELECT b FROM BillRecord b WHERE b.userId = :userId AND b.type = '支出' AND b.date BETWEEN :start AND :end ORDER BY b.amount DESC")
    List<BillRecord> findTopExpense(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end, Pageable pageable);
}
