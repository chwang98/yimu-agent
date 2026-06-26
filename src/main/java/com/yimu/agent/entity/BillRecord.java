package com.yimu.agent.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "bill_record", uniqueConstraints = @UniqueConstraint(columnNames = {"date", "remark", "user_id"}))
public class BillRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String type;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    private String category;

    @Column(name = "sub_category")
    private String subCategory;

    private String account;

    private String book;

    @Column(precision = 12, scale = 2)
    private BigDecimal refund = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal discount = BigDecimal.ZERO;

    @Column(columnDefinition = "TEXT")
    private String remark;

    private String tags;

    @Column(name = "reimbursement_account")
    private String reimbursementAccount;

    @Column(name = "reimbursement_amount", precision = 12, scale = 2)
    private BigDecimal reimbursementAmount = BigDecimal.ZERO;

    @Column(name = "reimbursement_detail")
    private String reimbursementDetail;

    private String currency = "CNY";

    private String address;

    @Column(name = "created_by")
    private String createdBy;

    @Column(columnDefinition = "TEXT")
    private String attachments;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
