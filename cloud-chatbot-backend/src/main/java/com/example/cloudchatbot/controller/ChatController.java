package com.example.cloudchatbot.controller;

import com.example.cloudchatbot.dto.ChatRequest;
import com.example.cloudchatbot.dto.ChatResponse;
import com.example.cloudchatbot.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {
        if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            ChatResponse response = new ChatResponse();
            response.setContent("请输入您的问题。");
            return ResponseEntity.badRequest().body(response);
        }

        ChatResponse response = chatService.chat(request);
        return ResponseEntity.ok(response);
    }
}
