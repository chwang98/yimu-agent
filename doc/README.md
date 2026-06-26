# 项目说明

## 项目简介

智能账单数据分析 Agent —— 通过自然语言对话方式，帮助个人或小团队完成账单查询、收支统计、趋势分析、报销管理等任务。

前端 Web 应用提供用户认证、Excel 导入合并、账单查看及 Agent 对话功能。

## 目录结构

```
yimu-agent/
├── doc/                       # 项目文档
│   ├── README.md              # 项目说明（当前文件）
│   ├── progress.md            # 开发进度
│   ├── api.md                 # API 接口文档
│   └── data-dictionary.md     # 数据字典
├── web/                       # 前端 Web 应用（React）
├── src/                       # 后端 Spring Boot 源代码
│   ├── main/
│   │   ├── java/
│   │   │   └── com/yimu/agent/
│   │   │       ├── controller/    # REST Controller
│   │   │       ├── service/       # 业务逻辑
│   │   │       ├── repository/    # JPA Repository
│   │   │       ├── entity/        # 数据库实体
│   │   │       ├── agent/         # Agent/Tools 定义
│   │   │       └── config/        # 配置类（含 Sa-Token 配置）
│   │   └── resources/
│   └── test/
├── 产品文档.md                # 产品需求与架构文档
└── CLAUDE.MD                  # 文档维护规则
```

## 技术选型

### 后端
- **语言**: Java 17
- **框架**: Spring Boot 3.x
- **AI**: LangChain4j + Spring AI
- **数据库**: MySQL / PostgreSQL
- **ORM**: Spring Data JPA (Hibernate)
- **安全**: Sa-Token（登录认证、权限校验）
- **Excel**: Easy Excel

### 前端
- **框架**: React 18
- **样式**: Tailwind CSS
- **设计风格**: Material Design
- **图表**: ECharts
- **HTTP 客户端**: Axios

### LLM
- OpenAI API 或其他兼容模型

## 启动命令

### 后端
```bash
# 安装依赖
./mvnw clean install

# 启动开发环境
./mvnw spring-boot:run

# 运行测试
./mvnw test
```

### 前端
```bash
cd web/

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```
