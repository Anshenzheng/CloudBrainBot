package com.cloudbrain.chatbot.controller;

import com.cloudbrain.chatbot.dto.ChatRequest;
import com.cloudbrain.chatbot.dto.ChatResponse;
import com.cloudbrain.chatbot.service.DeepSeekService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private static final Logger logger = LoggerFactory.getLogger(ChatController.class);

    private final DeepSeekService deepSeekService;

    public ChatController(DeepSeekService deepSeekService) {
        this.deepSeekService = deepSeekService;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        try {
            logger.info("Received chat request: {}", request.getMessage());
            String response = deepSeekService.chat(request.getMessage());
            return ResponseEntity.ok(ChatResponse.success(response));
        } catch (Exception e) {
            logger.error("Error processing chat request", e);
            return ResponseEntity.internalServerError()
                    .body(ChatResponse.error(e.getMessage()));
        }
    }
}
