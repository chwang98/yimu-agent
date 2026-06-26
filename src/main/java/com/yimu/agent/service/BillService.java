package com.yimu.agent.service;

import com.alibaba.excel.EasyExcel;
import com.alibaba.excel.context.AnalysisContext;
import com.alibaba.excel.read.listener.ReadListener;
import com.yimu.agent.entity.BillRecord;
import com.yimu.agent.entity.ImportLog;
import com.yimu.agent.repository.BillRecordRepository;
import com.yimu.agent.repository.ImportLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class BillService {

    private final BillRecordRepository billRecordRepository;
    private final ImportLogRepository importLogRepository;

    private static final DateTimeFormatter[] DATE_FORMATTERS = {
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd"),
            DateTimeFormatter.ofPattern("yyyy/MM/dd"),
            DateTimeFormatter.ofPattern("yyyy/MM/dd HH:mm")
    };

    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) return null;
        for (DateTimeFormatter fmt : DATE_FORMATTERS) {
            try {
                return LocalDate.parse(dateStr, fmt);
            } catch (Exception ignored) {
            }
        }
        return LocalDate.parse(dateStr.substring(0, 10)); // fallback: take first 10 chars
    }

    private BigDecimal parseBigDecimal(String str) {
        if (str == null || str.trim().isEmpty()) return BigDecimal.ZERO;
        str = str.replace(",", "").replace("，", "").trim();
        return new BigDecimal(str);
    }

    public Map<String, Object> previewExcel(MultipartFile file) {
        List<Map<String, Object>> rows = new ArrayList<>();
        try {
            EasyExcel.read(file.getInputStream(), new ReadListener<Map<Integer, String>>() {
                @Override
                public void invoke(Map<Integer, String> data, AnalysisContext context) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("date", data.get(0));
                    row.put("type", data.get(1));
                    row.put("amount", data.get(2));
                    row.put("category", data.get(3));
                    row.put("subCategory", data.get(4));
                    row.put("account", data.get(5));
                    row.put("book", data.get(6));
                    row.put("refund", data.get(7));
                    row.put("discount", data.get(8));
                    row.put("remark", data.get(9));
                    rows.add(row);
                }

                @Override
                public void doAfterAllAnalysed(AnalysisContext context) {
                }
            }).sheet().headRowNumber(1).doRead();
        } catch (IOException e) {
            throw new RuntimeException("读取Excel文件失败", e);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("totalRows", rows.size());
        result.put("preview", rows.size() > 5 ? rows.subList(0, 5) : rows);
        return result;
    }

    public Map<String, Object> importExcel(MultipartFile file, Long userId) {
        List<BillRecord> records = new ArrayList<>();
        try {
            EasyExcel.read(file.getInputStream(), new ReadListener<Map<Integer, String>>() {
                @Override
                public void invoke(Map<Integer, String> data, AnalysisContext context) {
                    BillRecord record = convertToBillRecord(data, userId);
                    records.add(record);
                }

                @Override
                public void doAfterAllAnalysed(AnalysisContext context) {
                }
            }).sheet().headRowNumber(1).doRead();
        } catch (IOException e) {
            throw new RuntimeException("读取Excel文件失败", e);
        }

        AtomicInteger inserted = new AtomicInteger(0);
        AtomicInteger updated = new AtomicInteger(0);

        for (BillRecord record : records) {
            Optional<BillRecord> existing = billRecordRepository
                    .findByUserIdAndDateAndRemark(userId, record.getDate(), record.getRemark());
            if (existing.isPresent()) {
                BillRecord exist = existing.get();
                exist.setType(record.getType());
                exist.setAmount(record.getAmount());
                exist.setCategory(record.getCategory());
                exist.setSubCategory(record.getSubCategory());
                exist.setAccount(record.getAccount());
                exist.setBook(record.getBook());
                exist.setRefund(record.getRefund());
                exist.setDiscount(record.getDiscount());
                exist.setTags(record.getTags());
                exist.setReimbursementAccount(record.getReimbursementAccount());
                exist.setReimbursementAmount(record.getReimbursementAmount());
                exist.setReimbursementDetail(record.getReimbursementDetail());
                exist.setCurrency(record.getCurrency());
                exist.setAddress(record.getAddress());
                billRecordRepository.save(exist);
                updated.incrementAndGet();
            } else {
                billRecordRepository.save(record);
                inserted.incrementAndGet();
            }
        }

        ImportLog log = new ImportLog();
        log.setUserId(userId);
        log.setFileName(file.getOriginalFilename());
        log.setTotalRows(records.size());
        log.setInserted(inserted.get());
        log.setUpdated(updated.get());
        importLogRepository.save(log);

        Map<String, Object> result = new HashMap<>();
        result.put("fileName", file.getOriginalFilename());
        result.put("totalRows", records.size());
        result.put("inserted", inserted.get());
        result.put("updated", updated.get());
        return result;
    }

    private BillRecord convertToBillRecord(Map<Integer, String> data, Long userId) {
        BillRecord record = new BillRecord();
        record.setUserId(userId);

        String dateStr = data.get(0);
        if (dateStr != null && !dateStr.isEmpty()) {
            record.setDate(parseDate(dateStr));
        }
        record.setType(data.get(1));

        String amountStr = data.get(2);
        record.setAmount(parseBigDecimal(amountStr));
        record.setCategory(data.get(3));
        record.setSubCategory(data.get(4));
        record.setAccount(data.get(5));
        record.setBook(data.get(6));

        record.setRefund(parseBigDecimal(data.get(7)));
        record.setDiscount(parseBigDecimal(data.get(8)));
        record.setRemark(data.get(9));
        record.setTags(data.get(10));

        String reimbursementAccount = data.get(11);
        record.setReimbursementAccount(reimbursementAccount);

        record.setReimbursementAmount(parseBigDecimal(data.get(12)));

        record.setReimbursementDetail(data.get(13));
        record.setCurrency(data.getOrDefault(14, "CNY"));
        record.setAddress(data.get(15));

        return record;
    }
}
