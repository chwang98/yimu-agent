package com.yimu.agent.controller;

import cn.dev33.satoken.stp.StpUtil;
import com.yimu.agent.common.Result;
import com.yimu.agent.entity.BillRecord;
import com.yimu.agent.entity.ImportLog;
import com.yimu.agent.repository.BillRecordRepository;
import com.yimu.agent.repository.ImportLogRepository;
import com.yimu.agent.service.BillService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bill")
@RequiredArgsConstructor
public class BillController {

    private final BillService billService;
    private final BillRecordRepository billRecordRepository;
    private final ImportLogRepository importLogRepository;

    @GetMapping("/list")
    public Result<Page<BillRecord>> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long userId = StpUtil.getLoginIdAsLong();
        PageRequest pageable = PageRequest.of(page - 1, size, Sort.by("date").descending());
        Page<BillRecord> result = billRecordRepository.findByUserIdOrderByDateDesc(userId, pageable);
        return Result.success(result);
    }

    @PostMapping("/preview")
    public Result<Map<String, Object>> preview(@RequestParam MultipartFile file) {
        Map<String, Object> result = billService.previewExcel(file);
        return Result.success(result);
    }

    @PostMapping("/upload")
    public Result<Map<String, Object>> upload(@RequestParam MultipartFile file) {
        Long userId = StpUtil.getLoginIdAsLong();
        Map<String, Object> result = billService.importExcel(file, userId);
        return Result.success(result);
    }

    @GetMapping("/stats")
    public Result<Map<String, Object>> stats() {
        Long userId = StpUtil.getLoginIdAsLong();
        LocalDate now = LocalDate.now();
        LocalDate monthStart = now.withDayOfMonth(1);
        LocalDate monthEnd = now.withDayOfMonth(now.lengthOfMonth());

        BigDecimal income = billRecordRepository.sumAmountByUserIdAndTypeAndDateBetween(userId, "收入", monthStart, monthEnd);
        BigDecimal expense = billRecordRepository.sumAmountByUserIdAndTypeAndDateBetween(userId, "支出", monthStart, monthEnd);
        if (income == null) income = BigDecimal.ZERO;
        if (expense == null) expense = BigDecimal.ZERO;

        Map<String, Object> result = new HashMap<>();
        result.put("income", income);
        result.put("expense", expense);
        result.put("balance", income.subtract(expense));
        result.put("month", now.getMonthValue() + "月");
        return Result.success(result);
    }

    @GetMapping("/import-logs")
    public Result<List<ImportLog>> importLogs() {
        Long userId = StpUtil.getLoginIdAsLong();
        List<ImportLog> logs = importLogRepository.findByUserIdOrderByImportedAtDesc(userId);
        return Result.success(logs);
    }
}
