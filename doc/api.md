# API 接口文档

## 通用约定

- 基础路径：`/api`
- 请求格式：JSON
- 响应格式：JSON
- 认证方式：Sa-Token（Header: `Authorization: Bearer <token>` 或 Cookie）

### 通用响应结构

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

## 一、用户认证

### 1.1 用户注册

**POST** `/api/auth/register`

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | String | 是 | 用户名，唯一 |
| password | String | 是 | 密码，长度 6-32 |

**请求示例：**

```json
{
  "username": "zhangsan",
  "password": "123456"
}
```

**响应示例：**

```json
{
  "code": 0,
  "message": "注册成功",
  "data": null
}
```

### 1.2 用户登录

**POST** `/api/auth/login`

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | String | 是 | 用户名 |
| password | String | 是 | 密码 |

**请求示例：**

```json
{
  "username": "zhangsan",
  "password": "123456"
}
```

**响应示例：**

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "username": "zhangsan"
  }
}
```

---

## 二、Excel 导入

### 2.1 上传 Excel

**POST** `/api/bill/upload`

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| file | MultipartFile | 是 | Excel 文件 (.xlsx/.xls) |

**请求方式：** `multipart/form-data`

**响应示例：**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "fileName": "2025账单.xlsx",
    "totalRows": 120,
    "inserted": 95,
    "updated": 25,
    "skipped": 0,
    "importedAt": "2026-01-15T14:30:00"
  }
}
```

### 2.2 解析预览

**POST** `/api/bill/preview`

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| file | MultipartFile | 是 | Excel 文件 |

**响应示例：**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "totalRows": 120,
    "preview": [
      {
        "date": "2025-03-15",
        "type": "支出",
        "amount": 128.50,
        "category": "餐饮",
        "remark": "午餐外卖"
      }
    ]
  }
}
```

### 2.3 导入日志查询

**GET** `/api/bill/import-logs`

**响应示例：**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 1,
      "fileName": "2025账单.xlsx",
      "totalRows": 120,
      "inserted": 95,
      "updated": 25,
      "importedAt": "2026-01-15T14:30:00"
    }
  ]
}
```

---

## 三、账单查询

### 3.1 账单列表（分页）

**GET** `/api/bill/list`

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | int | 否 | 页码，默认 1 |
| size | int | 否 | 每页条数，默认 20 |
| startDate | String | 否 | 开始日期 yyyy-MM-dd |
| endDate | String | 否 | 结束日期 yyyy-MM-dd |
| type | String | 否 | 收支类型：收入/支出 |
| category | String | 否 | 类别 |
| account | String | 否 | 账户 |

**响应示例：**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "content": [
      {
        "id": 1,
        "date": "2025-03-15",
        "type": "支出",
        "amount": 128.50,
        "category": "餐饮",
        "subCategory": "外卖",
        "account": "工商银行",
        "remark": "午餐外卖",
        "tags": "日常"
      }
    ],
    "totalPages": 5,
    "totalElements": 100
  }
}
```

### 3.2 账单详情

**GET** `/api/bill/{id}`

**响应示例：**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "date": "2025-03-15",
    "type": "支出",
    "amount": 128.50,
    "category": "餐饮",
    "subCategory": "外卖",
    "account": "工商银行",
    "book": "日常账本",
    "refund": 0,
    "discount": 5.00,
    "remark": "午餐外卖",
    "tags": "日常",
    "reimbursementAccount": null,
    "reimbursementAmount": 0,
    "currency": "CNY",
    "address": "北京市朝阳区",
    "attachments": null
  }
}
```

### 3.3 收支统计

**GET** `/api/bill/stats`

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| startDate | String | 否 | 开始日期 |
| endDate | String | 否 | 结束日期 |

**响应示例：**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "totalIncome": 15000.00,
    "totalExpense": 8600.00,
    "balance": 6400.00
  }
}
```

### 3.4 账单导出

**GET** `/api/bill/export`

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| startDate | String | 否 | 开始日期 |
| endDate | String | 否 | 结束日期 |
| type | String | 否 | 收支类型 |
| category | String | 否 | 类别 |

响应为 Excel 文件流（`application/vnd.ms-excel`）。

---

## 四、Agent 对话

### 4.1 发送消息（SSE 流式）

**POST** `/api/agent/chat`

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| message | String | 是 | 用户消息 |
| conversationId | String | 否 | 对话 ID，不传则新建对话 |

**响应：** `text/event-stream` SSE 流式输出

```text
data: {"type":"text","content":"您"}

data: {"type":"text","content":"3月"}

data: {"type":"text","content":"餐饮支出3,400元"}

data: {"type":"done"}
```

### 4.2 对话历史列表

**GET** `/api/agent/conversations`

**响应示例：**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "conversationId": "conv-001",
      "title": "3月餐饮消费查询",
      "lastMessage": "您3月餐饮支出3,400元...",
      "updatedAt": "2026-03-20T10:30:00"
    }
  ]
}
```

### 4.3 对话消息历史

**GET** `/api/agent/conversations/{conversationId}/messages`

**响应示例：**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "role": "user",
      "content": "3月餐饮花了多少钱？",
      "timestamp": "2026-03-20T10:30:00"
    },
    {
      "role": "assistant",
      "content": "您3月餐饮支出3,400元...",
      "timestamp": "2026-03-20T10:30:05"
    }
  ]
}
```
