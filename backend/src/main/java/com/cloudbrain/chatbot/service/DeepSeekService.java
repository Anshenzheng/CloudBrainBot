package com.cloudbrain.chatbot.service;

import com.cloudbrain.chatbot.config.DeepSeekProperties;
import com.cloudbrain.chatbot.dto.ChatRequest;
import com.cloudbrain.chatbot.dto.ChatResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DeepSeekService {
    
    private final DeepSeekProperties properties;
    private final WebClient.Builder webClientBuilder;
    
    private static final String SYSTEM_PROMPT = "你是一个专业的云计算知识助手，专门帮助用户学习和理解云计算相关知识。" +
            "请用清晰、易懂的方式回答用户的问题，支持使用Markdown格式来组织回答内容，包括代码块、列表、标题等。" +
            "你的回答应该专业、准确、有帮助。";
    
    public Mono<String> chat(String userMessage) {
        log.info("Sending message to DeepSeek: {}", userMessage);
        
        List<ChatRequest.Message> messages = new ArrayList<>();
        messages.add(ChatRequest.Message.builder()
                .role("system")
                .content(SYSTEM_PROMPT)
                .build());
        messages.add(ChatRequest.Message.builder()
                .role("user")
                .content(userMessage)
                .build());
        
        ChatRequest request = ChatRequest.builder()
                .model(properties.getModel())
                .messages(messages)
                .temperature(properties.getTemperature())
                .max_tokens(properties.getMaxTokens())
                .build();
        
        WebClient webClient = webClientBuilder
                .baseUrl(properties.getUrl())
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + properties.getKey())
                .build();
        
        return webClient.post()
                .bodyValue(request)
                .retrieve()
                .bodyToMono(ChatResponse.class)
                .map(response -> {
                    if (response.getChoices() != null && !response.getChoices().isEmpty()) {
                        String content = response.getChoices().get(0).getMessage().getContent();
                        log.info("Received response from DeepSeek");
                        return content;
                    }
                    log.warn("Empty response from DeepSeek");
                    return "抱歉，我暂时无法回答您的问题，请稍后再试。";
                })
                .doOnError(error -> log.error("Error calling DeepSeek API: {}", error.getMessage(), error))
                .onErrorResume(error -> Mono.just("抱歉，调用AI服务时发生错误：" + error.getMessage()));
    }
}
