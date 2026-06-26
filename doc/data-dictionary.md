# 数据字典

## 表列表

- `app_user` — 用户表
- `bill_record` — 账单记录表
- `import_log` — 导入日志表

---

## app_user（用户表）

| 字段名 | 类型 | 约束 | 默认值 | 注释 |
|--------|------|------|--------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | — | 主键 |
| username | VARCHAR(50) | UNIQUE, NOT NULL | — | 用户名 |
| password | VARCHAR(255) | NOT NULL | — | 密码（BCrypt 加密） |
| created_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |

---

## bill_record（账单记录表）

| 字段名 | 类型 | 约束 | 默认值 | 注释 |
|--------|------|------|--------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | — | 主键 |
| user_id | BIGINT | NOT NULL, INDEX | — | 所属用户 ID |
| date | DATE | NOT NULL, INDEX | — | 交易日期 |
| type | VARCHAR(10) | INDEX | — | 收支类型：收入/支出 |
| amount | DECIMAL(12,2) | NOT NULL | — | 金额 |
| category | VARCHAR(50) | INDEX | — | 类别 |
| sub_category | VARCHAR(50) | | — | 二级分类 |
| account | VARCHAR(100) | INDEX | — | 账户 |
| book | VARCHAR(100) | | — | 账本 |
| refund | DECIMAL(12,2) | | 0.00 | 退款金额 |
| discount | DECIMAL(12,2) | | 0.00 | 优惠金额 |
| remark | TEXT | | — | 备注 |
| tags | VARCHAR(255) | | — | 标签 |
| reimbursement_account | VARCHAR(100) | | — | 报销账户 |
| reimbursement_amount | DECIMAL(12,2) | | 0.00 | 报销金额 |
| reimbursement_detail | VARCHAR(500) | | — | 报销明细 |
| currency | VARCHAR(10) | | CNY | 币种 |
| address | VARCHAR(255) | | — | 地址 |
| created_by | VARCHAR(50) | INDEX | — | 创建用户 |
| attachments | JSON | | — | 附件（JSON 数组） |
| created_at | DATETIME | | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | | CURRENT_TIMESTAMP ON UPDATE | 更新时间 |

**合并唯一约束：** `UNIQUE (date, remark, user_id)`

**索引：**
- `idx_date` ON (date)
- `idx_type` ON (type)
- `idx_category` ON (category)
- `idx_account` ON (account)
- `idx_user_id` ON (user_id)
- `idx_created_by` ON (created_by)

---

## import_log（导入日志表）

| 字段名 | 类型 | 约束 | 默认值 | 注释 |
|--------|------|------|--------|------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | — | 主键 |
| user_id | BIGINT | NOT NULL, INDEX | — | 操作用户 ID |
| file_name | VARCHAR(255) | NOT NULL | — | 上传文件名 |
| total_rows | INT | NOT NULL | 0 | Excel 总行数 |
| inserted | INT | NOT NULL | 0 | 新增行数 |
| updated | INT | NOT NULL | 0 | 更新行数 |
| imported_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 导入时间 |

---

## 实体关系

```
app_user (1) ──< (N) bill_record
app_user (1) ──< (N) import_log
```

- 一个用户拥有多条账单记录
- 一次导入操作（import_log）对应一个用户
