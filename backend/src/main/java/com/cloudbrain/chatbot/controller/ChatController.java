package com.cloudbrain.chatbot.controller;

import com.cloudbrain.chatbot.dto.ChatMessageResponse;
import com.cloudbrain.chatbot.dto.UserChatRequest;
import com.cloudbrain.chatbot.service.DeepSeekService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {
    
    private final DeepSeekService deepSeekService;
    
    @PostMapping
    public Mono<ResponseEntity<ChatMessageResponse>> chat(@RequestBody UserChatRequest request) {
        if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            return Mono.just(ResponseEntity.badRequest().build());
        }
        
        return deepSeekService.chat(request.getMessage())
                .map(response -> ResponseEntity.ok(
                        ChatMessageResponse.builder()
                                .role("assistant")
                                .content(response)
                                .build()
                ));
    }
    
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OK");
    }
}
