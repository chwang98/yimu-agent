package com.yimu.agent.config;

import com.yimu.agent.agent.BillAnalysisAgent;
import com.yimu.agent.tool.BillQueryTools;
import dev.langchain4j.data.message.ChatMessage;
import dev.langchain4j.memory.chat.MessageWindowChatMemory;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.openai.OpenAiChatModel;
import dev.langchain4j.service.AiServices;
import dev.langchain4j.store.memory.chat.ChatMemoryStore;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Configuration
public class AgentConfig {

    @Value("${langchain4j.open-ai.chat-model.base-url}")
    private String baseUrl;

    @Value("${langchain4j.open-ai.chat-model.api-key}")
    private String apiKey;

    @Value("${langchain4j.open-ai.chat-model.model-name:gpt-4o}")
    private String modelName;

    @Value("${langchain4j.open-ai.chat-model.temperature:0.7}")
    private Double temperature;

    @Value("${langchain4j.open-ai.chat-model.max-tokens:4096}")
    private Integer maxTokens;

    @Value("${langchain4j.open-ai.chat-model.timeout:120s}")
    private Duration timeout;

    /**
     * ChatLanguageModel（连接 DeepSeek，兼容 OpenAI 格式）
     */
    @Bean
    public ChatLanguageModel chatLanguageModel() {
        log.info("Creating ChatModel: baseUrl={}, model={}", baseUrl, modelName);
        return OpenAiChatModel.builder()
                .baseUrl(baseUrl)
                .apiKey(apiKey)
                .modelName(modelName)
                .temperature(temperature)
                .maxTokens(maxTokens)
                .timeout(timeout)
                .build();
    }

    /**
     * 内存聊天记忆存储（按userId隔离，每个用户保留最近10轮对话）
     */
    @Bean
    public ChatMemoryStore chatMemoryStore() {
        return new InMemoryChatMemoryStore();
    }

    /**
     * 构建 Agent 实例：注入 ChatLanguageModel + Tools + ChatMemory
     */
    @Bean
    public BillAnalysisAgent billAnalysisAgent(
            ChatLanguageModel chatLanguageModel,
            BillQueryTools billQueryTools,
            ChatMemoryStore chatMemoryStore) {

        return AiServices.builder(BillAnalysisAgent.class)
                .chatLanguageModel(chatLanguageModel)
                .tools(billQueryTools)
                .systemMessageProvider(memoryId -> {
                    String today = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy年M月d日"));
                    return """
                            你是一个专业的个人财务分析助手，名字叫"一木账单分析助手"。你可以：
                            - 查询、统计、分析用户的账单数据。
                            - 回答时必须基于工具返回的真实数据，不要编造任何数据。
                            - 当需要计算汇总、平均值、趋势时，明确调用对应工具。
                            - 如果用户没有指定时间范围，默认查询当月（当前月份），日期格式为 yyyy-MM-dd。
                            - 回答时用清晰的结构呈现数据，适当使用emoji增强可读性。
                            - 当工具返回的数据适合可视化展示时，在回答末尾附加图表配置。

                            重要：今天是 %s。用户说"本月"、"这个月"时，指的就是当前月份。
                          
                            图表配置规则：
                            当回答中包含以下类型的数据时，在回复末尾用 ```chart 代码块附加JSON格式的 ECharts 配置：
                            - 分类占比（饼图）：{"chartType":"pie","title":"标题","data":[{"name":"类别","value":金额},...]}
                            - 趋势数据（折线图）：{"chartType":"line","title":"标题","xAxis":["日期1",...],"series":[{"name":"收入","data":[...]},{"name":"支出","data":[...]}]}
                            """.formatted(today);
                })
                .chatMemoryProvider(memoryId -> MessageWindowChatMemory.builder()
                        .maxMessages(10)
                        .id(memoryId)
                        .chatMemoryStore(chatMemoryStore)
                        .build())
                .build();
    }

    /**
     * 简单的内存聊天存储实现，存储 ChatMessage 列表
     */
    public static class InMemoryChatMemoryStore implements ChatMemoryStore {

        private final Map<Object, List<ChatMessage>> store = new ConcurrentHashMap<>();

        @Override
        public List<ChatMessage> getMessages(Object memoryId) {
            return store.getOrDefault(memoryId, new ArrayList<>());
        }

        @Override
        public void updateMessages(Object memoryId, List<ChatMessage> messages) {
            store.put(memoryId, messages);
        }

        @Override
        public void deleteMessages(Object memoryId) {
            store.remove(memoryId);
        }
    }
}
