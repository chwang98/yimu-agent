package com.yimu.agent.tool;

import com.yimu.agent.common.UserContextHolder;
import com.yimu.agent.entity.BillRecord;
import com.yimu.agent.repository.BillRecordRepository;
import dev.langchain4j.agent.tool.P;
import dev.langchain4j.agent.tool.Tool;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class BillQueryTools {

    private final BillRecordRepository billRepo;

    private static final Map<String, BigDecimal> EXCHANGE_RATES = new HashMap<>();

    static {
        EXCHANGE_RATES.put("USD", new BigDecimal("7.25"));
        EXCHANGE_RATES.put("EUR", new BigDecimal("7.85"));
        EXCHANGE_RATES.put("GBP", new BigDecimal("9.15"));
        EXCHANGE_RATES.put("JPY", new BigDecimal("0.048"));
        EXCHANGE_RATES.put("HKD", new BigDecimal("0.93"));
        EXCHANGE_RATES.put("KRW", new BigDecimal("0.0054"));
        EXCHANGE_RATES.put("AUD", new BigDecimal("4.75"));
        EXCHANGE_RATES.put("CAD", new BigDecimal("5.30"));
        EXCHANGE_RATES.put("CNY", BigDecimal.ONE);
    }

    private Long getUserId() {
        return UserContextHolder.getUserId();
    }

    @Tool("按条件查询交易明细，支持日期范围、收支类型、类别、账户、标签、报销账户等筛选。返回符合条件的账单列表")
    public List<Map<String, Object>> queryTransactions(
            @P("开始日期，格式yyyy-MM-dd，如2026-01-01") String startDate,
            @P("结束日期，格式yyyy-MM-dd，如2026-01-31") String endDate,
            @P("收支类型：收入/支出，不传则查全部") String type,
            @P("类别，如餐饮、交通、购物等") String category,
            @P("二级分类") String subCategory,
            @P("账户，如微信、支付宝、工商银行等") String account,
            @P("标签关键词") String tag,
            @P("报销账户") String reimburseAccount) {

        LocalDate start = parseDate(startDate);
        LocalDate end = parseDate(endDate);
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        Long uid = getUserId();
        List<BillRecord> records = billRepo.findByUserIdAndDateBetweenOrderByDateDesc(uid, start, end);

        return records.stream()
                .filter(r -> type == null || type.isEmpty() || type.equals(r.getType()))
                .filter(r -> category == null || category.isEmpty() ||
                        (r.getCategory() != null && r.getCategory().contains(category)))
                .filter(r -> subCategory == null || subCategory.isEmpty() ||
                        (r.getSubCategory() != null && r.getSubCategory().contains(subCategory)))
                .filter(r -> account == null || account.isEmpty() ||
                        (r.getAccount() != null && r.getAccount().contains(account)))
                .filter(r -> tag == null || tag.isEmpty() ||
                        (r.getTags() != null && r.getTags().contains(tag)))
                .filter(r -> reimburseAccount == null || reimburseAccount.isEmpty() ||
                        (r.getReimbursementAccount() != null && r.getReimbursementAccount().contains(reimburseAccount)))
                .limit(200)
                .map(this::toMap)
                .collect(Collectors.toList());
    }

    @Tool("获取按分类、账户、标签或月份维度的统计汇总。返回各分组的支出金额及占比")
    public Map<String, Object> getSummary(
            @P("开始日期，yyyy-MM-dd") String startDate,
            @P("结束日期，yyyy-MM-dd") String endDate,
            @P("分组维度：CATEGORY/ACCOUNT/TAG/MONTH，默认为CATEGORY") String groupBy) {

        LocalDate start = parseDate(startDate);
        LocalDate end = parseDate(endDate);
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        Long uid = getUserId();
        List<Object[]> raw;
        String dimName;

        if (groupBy == null) groupBy = "CATEGORY";

        switch (groupBy.toUpperCase()) {
            case "ACCOUNT":
                raw = billRepo.sumByAccount(uid, start, end);
                dimName = "账户";
                break;
            case "TAG":
                raw = billRepo.sumByTag(uid, start, end);
                dimName = "标签";
                break;
            case "MONTH":
                raw = billRepo.sumByMonth(uid, start, end);
                dimName = "月份";
                break;
            default:
                raw = billRepo.sumByCategory(uid, start, end);
                dimName = "类别";
        }

        BigDecimal total = raw.stream()
                .map(r -> (BigDecimal) r[1])
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Map<String, Object>> items = new ArrayList<>();
        for (Object[] row : raw) {
            String name = row[0] != null ? row[0].toString() : "未知";
            BigDecimal amount = (BigDecimal) row[1];

            if ("MONTH".equalsIgnoreCase(groupBy) && row.length >= 3) {
                name = row[0] + " " + row[1];
                amount = (BigDecimal) row[2];
            }

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("name", name);
            item.put("amount", amount);
            item.put("percentage", total.compareTo(BigDecimal.ZERO) > 0
                    ? amount.divide(total, 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100")).setScale(1, RoundingMode.HALF_UP) + "%"
                    : "0%");
            items.add(item);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("dimension", dimName);
        result.put("total", total);
        result.put("items", items);
        result.put("dateRange", start + " ~ " + end);
        return result;
    }

    @Tool("获取一段时间内的每日收入/支出趋势数据，用于绘制折线图")
    public Map<String, Object> getTrend(
            @P("开始日期，yyyy-MM-dd") String startDate,
            @P("结束日期，yyyy-MM-dd") String endDate) {

        LocalDate start = parseDate(startDate);
        LocalDate end = parseDate(endDate);
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        Long uid = getUserId();
        List<Object[]> raw = billRepo.sumByDay(uid, start, end);

        Map<LocalDate, BigDecimal> incomeMap = new LinkedHashMap<>();
        Map<LocalDate, BigDecimal> expenseMap = new LinkedHashMap<>();

        for (Object[] row : raw) {
            LocalDate date = (LocalDate) row[0];
            String type = (String) row[1];
            BigDecimal amount = (BigDecimal) row[2];

            if ("收入".equals(type)) {
                incomeMap.merge(date, amount, BigDecimal::add);
            } else {
                expenseMap.merge(date, amount, BigDecimal::add);
            }
        }

        List<String> dates = new ArrayList<>();
        List<BigDecimal> incomes = new ArrayList<>();
        List<BigDecimal> expenses = new ArrayList<>();
        List<BigDecimal> netValues = new ArrayList<>();

        LocalDate d = start;
        while (!d.isAfter(end)) {
            dates.add(d.toString());
            BigDecimal inc = incomeMap.getOrDefault(d, BigDecimal.ZERO);
            BigDecimal exp = expenseMap.getOrDefault(d, BigDecimal.ZERO);
            incomes.add(inc);
            expenses.add(exp);
            netValues.add(inc.subtract(exp));
            d = d.plusDays(1);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("dates", dates);
        result.put("income", incomes);
        result.put("expense", expenses);
        result.put("net", netValues);
        return result;
    }

    @Tool("获取退款统计，包含退款总额、退款笔数、按类别分布的退款情况")
    public Map<String, Object> getRefundStats(
            @P("开始日期，yyyy-MM-dd") String startDate,
            @P("结束日期，yyyy-MM-dd") String endDate) {

        LocalDate start = parseDate(startDate);
        LocalDate end = parseDate(endDate);
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        Long uid = getUserId();
        Object[] stats = billRepo.refundStats(uid, start, end);
        List<Object[]> byCategory = billRepo.refundByCategory(uid, start, end);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalRefund", stats[0] != null ? stats[0] : BigDecimal.ZERO);
        result.put("refundCount", stats[1] != null ? stats[1] : 0);

        List<Map<String, Object>> categoryBreakdown = new ArrayList<>();
        for (Object[] row : byCategory) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("category", row[0]);
            item.put("amount", row[1]);
            categoryBreakdown.add(item);
        }
        result.put("byCategory", categoryBreakdown);
        result.put("dateRange", start + " ~ " + end);
        return result;
    }

    @Tool("获取报销汇总：按报销账户统计报销金额和笔数")
    public Map<String, Object> getReimbursementStats() {
        Long uid = getUserId();
        List<Object[]> raw = billRepo.reimbursementStats(uid);

        List<Map<String, Object>> items = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (Object[] row : raw) {
            Map<String, Object> item = new LinkedHashMap<>();
            String account = row[0] != null ? row[0].toString() : "未知";
            BigDecimal amount = (BigDecimal) row[1];
            int count = ((Number) row[2]).intValue();
            item.put("account", account);
            item.put("amount", amount);
            item.put("count", count);
            items.add(item);
            total = total.add(amount);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalReimbursement", total);
        result.put("items", items);
        return result;
    }

    @Tool("获取优惠统计：优惠总额和优惠笔数")
    public Map<String, Object> getDiscountStats(
            @P("开始日期，yyyy-MM-dd") String startDate,
            @P("结束日期，yyyy-MM-dd") String endDate) {

        LocalDate start = parseDate(startDate);
        LocalDate end = parseDate(endDate);
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        Long uid = getUserId();
        Object[] stats = billRepo.discountStats(uid, start, end);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalDiscount", stats[0] != null ? stats[0] : BigDecimal.ZERO);
        result.put("discountCount", stats[1] != null ? stats[1] : 0);
        result.put("dateRange", start + " ~ " + end);
        return result;
    }

    @Tool("货币转换：根据内置汇率将外币金额转换为人民币。支持USD/EUR/GBP/JPY/HKD/KRW/AUD/CAD等")
    public Map<String, Object> convertCurrency(
            @P("原币金额") BigDecimal amount,
            @P("原币种代码，如USD、EUR") String currency) {

        if (currency == null || "CNY".equalsIgnoreCase(currency)) {
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("originalAmount", amount);
            result.put("originalCurrency", "CNY");
            result.put("convertedAmount", amount);
            result.put("targetCurrency", "CNY");
            result.put("rate", BigDecimal.ONE);
            return result;
        }

        BigDecimal rate = EXCHANGE_RATES.getOrDefault(currency.toUpperCase(), BigDecimal.ONE);
        BigDecimal converted = amount.multiply(rate).setScale(2, RoundingMode.HALF_UP);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("originalAmount", amount);
        result.put("originalCurrency", currency.toUpperCase());
        result.put("convertedAmount", converted);
        result.put("targetCurrency", "CNY");
        result.put("rate", rate);
        return result;
    }

    @Tool("获取一段时间内最大的一笔支出记录")
    public Map<String, Object> getTopExpense(
            @P("开始日期，yyyy-MM-dd") String startDate,
            @P("结束日期，yyyy-MM-dd") String endDate) {

        LocalDate start = parseDate(startDate);
        LocalDate end = parseDate(endDate);
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        Long uid = getUserId();
        List<BillRecord> top = billRepo.findTopExpense(uid, start, end, PageRequest.of(0, 1));

        if (top.isEmpty()) {
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("found", false);
            return result;
        }

        Map<String, Object> result = toMap(top.get(0));
        result.put("found", true);
        return result;
    }

    @Tool("获取收支总览：收入总额、支出总额、结余、收支笔数")
    public Map<String, Object> getOverview(
            @P("开始日期，yyyy-MM-dd") String startDate,
            @P("结束日期，yyyy-MM-dd") String endDate) {

        LocalDate start = parseDate(startDate);
        LocalDate end = parseDate(endDate);
        if (start == null) start = LocalDate.now().withDayOfMonth(1);
        if (end == null) end = LocalDate.now();

        Long uid = getUserId();
        BigDecimal income = billRepo.sumAmountByUserIdAndTypeAndDateBetween(uid, "收入", start, end);
        BigDecimal expense = billRepo.sumAmountByUserIdAndTypeAndDateBetween(uid, "支出", start, end);
        if (income == null) income = BigDecimal.ZERO;
        if (expense == null) expense = BigDecimal.ZERO;

        long count = billRepo.sumByDay(uid, start, end).stream()
                .mapToLong(r -> 1)
                .sum();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("income", income);
        result.put("expense", expense);
        result.put("balance", income.subtract(expense));
        result.put("dateRange", start + " ~ " + end);
        result.put("transactionCount", count);
        return result;
    }

    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) return null;
        try {
            return LocalDate.parse(dateStr, DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        } catch (Exception e) {
            return null;
        }
    }

    private Map<String, Object> toMap(BillRecord r) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("date", r.getDate() != null ? r.getDate().toString() : "");
        map.put("type", r.getType());
        map.put("amount", r.getAmount());
        map.put("category", r.getCategory());
        map.put("subCategory", r.getSubCategory());
        map.put("account", r.getAccount());
        map.put("book", r.getBook());
        map.put("refund", r.getRefund());
        map.put("discount", r.getDiscount());
        map.put("remark", r.getRemark());
        map.put("tags", r.getTags());
        map.put("reimbursementAccount", r.getReimbursementAccount());
        map.put("reimbursementAmount", r.getReimbursementAmount());
        map.put("currency", r.getCurrency());
        return map;
    }
}
