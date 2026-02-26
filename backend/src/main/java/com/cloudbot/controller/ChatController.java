package com.cloudbot.controller;

import com.cloudbot.dto.ChatRequest;
import com.cloudbot.dto.ChatResponse;
import com.cloudbot.service.AiModelService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    private final AiModelService aiModelService;

    public ChatController(AiModelService aiModelService) {
        this.aiModelService = aiModelService;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {
        if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(new ChatResponse(null, false, "消息不能为空"));
        }

        try {
            String reply = aiModelService.chat(request.getMessage());
            return ResponseEntity.ok(new ChatResponse(reply, true));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new ChatResponse(null, false, "服务器内部错误: " + e.getMessage()));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OK");
    }
}
