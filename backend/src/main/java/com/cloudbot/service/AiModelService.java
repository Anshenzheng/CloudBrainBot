package com.cloudbot.service;

import com.cloudbot.config.AiModelConfig;
import com.cloudbot.config.CloudBotConfig;
import com.cloudbot.dto.AiChatRequest;
import com.cloudbot.dto.AiChatResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.ArrayList;
import java.util.List;

@Service
public class AiModelService {
    private static final Logger logger = LoggerFactory.getLogger(AiModelService.class);

    private final AiModelConfig aiModelConfig;
    private final CloudBotConfig cloudBotConfig;
    private final WebClient webClient;

    public AiModelService(AiModelConfig aiModelConfig, CloudBotConfig cloudBotConfig) {
        this.aiModelConfig = aiModelConfig;
        this.cloudBotConfig = cloudBotConfig;
        this.webClient = WebClient.builder()
                .baseUrl(aiModelConfig.getApiUrl())
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    public String chat(String userMessage) {
        try {
            List<AiChatRequest.Message> messages = new ArrayList<>();
            messages.add(new AiChatRequest.Message("system", cloudBotConfig.getSystemPrompt()));
            messages.add(new AiChatRequest.Message("user", userMessage));

            AiChatRequest request = new AiChatRequest(
                    aiModelConfig.getModelName(),
                    messages,
                    aiModelConfig.getMaxTokens(),
                    aiModelConfig.getTemperature()
            );

            logger.info("Sending request to AI model: {}", aiModelConfig.getModelName());

            AiChatResponse response = webClient.post()
                    .uri("")
                    .header("Authorization", "Bearer " + aiModelConfig.getApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(AiChatResponse.class)
                    .block();

            if (response != null && response.getChoices() != null && !response.getChoices().isEmpty()) {
                String content = response.getChoices().get(0).getMessage().getContent();
                logger.info("Received response from AI model successfully");
                return content;
            } else {
                logger.error("Empty response from AI model");
                return "抱歉，AI模型返回了空响应，请稍后重试。";
            }
        } catch (Exception e) {
            logger.error("Error calling AI model: {}", e.getMessage(), e);
            return "抱歉，调用AI模型时发生错误：" + e.getMessage();
        }
    }
}
