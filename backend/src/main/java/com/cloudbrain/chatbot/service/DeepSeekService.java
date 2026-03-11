package com.cloudbrain.chatbot.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
public class DeepSeekService {

    private final OkHttpClient httpClient;
    private final ObjectMapper objectMapper;

    @Value("${deepseek.api-key}")
    private String apiKey;

    @Value("${deepseek.api-url}")
    private String apiUrl;

    @Value("${deepseek.model}")
    private String model;

    public DeepSeekService() {
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .readTimeout(60, TimeUnit.SECONDS)
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public String chat(String message) throws IOException {
        System.out.println("API Key: " + (apiKey != null ? "***" : "null"));
        System.out.println("API URL: " + apiUrl);
        System.out.println("Model: " + model);

        var requestBody = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of(
                                "role", "system",
                                "content", "你是一个专业的云计算知识导师，擅长用简洁明了的方式解释云计算概念、技术和最佳实践。请用中文回答用户的问题，支持使用Markdown格式。"
                        ),
                        Map.of(
                                "role", "user",
                                "content", message
                        )
                ),
                "temperature", 0.7,
                "max_tokens", 2000
        );

        var json = objectMapper.writeValueAsString(requestBody);

        var request = new Request.Builder()
                .url(apiUrl)
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .post(RequestBody.create(json, MediaType.get("application/json")))
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                var errorBody = response.body() != null ? response.body().string() : "no body";
                System.out.println("API Error: " + response.code() + " - " + response.message() + " - " + errorBody);
                throw new IOException("API请求失败: " + response.code() + " - " + response.message());
            }

            var responseBody = response.body().string();
            var jsonNode = objectMapper.readTree(responseBody);
            JsonNode choices = jsonNode.get("choices");
            if (choices != null && choices.isArray() && choices.size() > 0) {
                var content = choices.get(0).get("message").get("content").asText();
                return content;
            }
            throw new IOException("无法解析API响应: " + responseBody);
        }
    }
}
