package com.yimu.agent.controller;

import cn.dev33.satoken.stp.StpUtil;
import com.yimu.agent.agent.BillAnalysisAgent;
import com.yimu.agent.common.UserContextHolder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Slf4j
@RestController
@RequestMapping("/api/agent")
@RequiredArgsConstructor
public class AgentChatController {

    private final BillAnalysisAgent billAnalysisAgent;
    private final ExecutorService executor = Executors.newCachedThreadPool();

    @PostMapping(value = "/chat", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter chat(@RequestBody Map<String, String> body) {
        String userId = StpUtil.getLoginIdAsString();
        String message = body.get("message");

        if (message == null || message.isBlank()) {
            SseEmitter emitter = new SseEmitter(0L);
            try {
                emitter.send(SseEmitter.event().name("error").data("消息不能为空"));
                emitter.complete();
            } catch (IOException e) {
                emitter.completeWithError(e);
            }
            return emitter;
        }

        SseEmitter emitter = new SseEmitter(0L); // 无超时

        executor.execute(() -> {
            try {
                UserContextHolder.setUserId(Long.valueOf(userId));
                String response = billAnalysisAgent.chat(userId, message);
                // 按 Unicode 码点分块发送，避免 emoji 代理对被拆成 ??
                int chunkSize = 8;
                int total = response.codePointCount(0, response.length());
                for (int i = 0; i < total; i += chunkSize) {
                    int start = response.offsetByCodePoints(0, i);
                    int end = response.offsetByCodePoints(0, Math.min(i + chunkSize, total));
                    emitter.send(SseEmitter.event()
                            .name("token")
                            .data(response.substring(start, end)));
                    try {
                        Thread.sleep(30); // 模拟打字延迟
                    } catch (InterruptedException ignored) {
                    }
                }
                emitter.send(SseEmitter.event().name("done").data("[DONE]"));
                emitter.complete();
            } catch (Exception e) {
                log.error("Agent chat error for user {}", userId, e);
                try {
                    emitter.send(SseEmitter.event()
                            .name("error")
                            .data("抱歉，处理请求时出错了：" + e.getMessage()));
                    emitter.complete();
                } catch (IOException ex) {
                    emitter.completeWithError(ex);
                }
            } finally {
                UserContextHolder.clear();
            }
        });

        return emitter;
    }
}
