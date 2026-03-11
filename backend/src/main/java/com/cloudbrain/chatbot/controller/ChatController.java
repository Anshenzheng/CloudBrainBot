package com.cloudbrain.chatbot.controller;

import com.cloudbrain.chatbot.dto.ChatRequest;
import com.cloudbrain.chatbot.dto.ChatResponse;
import com.cloudbrain.chatbot.service.DeepSeekService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final DeepSeekService deepSeekService;

    @Value("${deepseek.api-key}")
    private String apiKey;

    @Value("${deepseek.api-url}")
    private String apiUrl;

    @Value("${deepseek.model}")
    private String model;

    public ChatController(DeepSeekService deepSeekService) {
        this.deepSeekService = deepSeekService;
    }

    @GetMapping("/config")
    public Map<String, String> getConfig() {
        return Map.of(
                "apiKey", apiKey != null ? "***" : "null",
                "apiUrl", apiUrl != null ? apiUrl : "null",
                "model", model != null ? model : "null"
        );
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {
        if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new ChatResponse("消息不能为空", false));
        }

        try {
            var response = deepSeekService.chat(request.getMessage());
            return ResponseEntity.ok(new ChatResponse(response));
        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body(new ChatResponse("AI服务调用失败: " + e.getMessage(), false));
        }
    }
}
