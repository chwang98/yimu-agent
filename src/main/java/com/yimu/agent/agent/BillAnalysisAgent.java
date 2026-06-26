package com.yimu.agent.agent;

import dev.langchain4j.service.MemoryId;
import dev.langchain4j.service.UserMessage;

public interface BillAnalysisAgent {

    String chat(@MemoryId String userId, @UserMessage String message);
}
