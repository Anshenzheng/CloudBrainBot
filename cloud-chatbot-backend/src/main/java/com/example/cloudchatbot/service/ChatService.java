package com.example.cloudchatbot.service;

import com.example.cloudchatbot.config.DeepSeekProperties;
import com.example.cloudchatbot.dto.ChatRequest;
import com.example.cloudchatbot.dto.ChatResponse;
import com.example.cloudchatbot.dto.DeepSeekRequest;
import com.example.cloudchatbot.dto.DeepSeekResponse;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

@Service
public class ChatService {

    private final DeepSeekProperties deepSeekProperties;
    private final RestTemplate restTemplate;

    public ChatService(DeepSeekProperties deepSeekProperties) {
        this.deepSeekProperties = deepSeekProperties;
        this.restTemplate = new RestTemplate();
    }

    public ChatResponse chat(ChatRequest request) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(deepSeekProperties.getApiKey());

        DeepSeekRequest deepSeekRequest = buildDeepSeekRequest(request.getMessage());

        HttpEntity<DeepSeekRequest> requestEntity = new HttpEntity<>(deepSeekRequest, headers);

        ResponseEntity<DeepSeekResponse> responseEntity = restTemplate.postForEntity(
                deepSeekProperties.getApiUrl(),
                requestEntity,
                DeepSeekResponse.class
        );

        DeepSeekResponse deepSeekResponse = responseEntity.getBody();
        ChatResponse chatResponse = new ChatResponse();

        if (deepSeekResponse != null && !deepSeekResponse.getChoices().isEmpty()) {
            String content = deepSeekResponse.getChoices().get(0).getMessage().getContent();
            chatResponse.setContent(content);
        } else {
            chatResponse.setContent("抱歉，我无法回答您的问题，请稍后再试。");
        }

        return chatResponse;
    }

    private DeepSeekRequest buildDeepSeekRequest(String message) {
        DeepSeekRequest request = new DeepSeekRequest();
        request.setModel(deepSeekProperties.getModel());
        request.setTemperature(deepSeekProperties.getTemperature());
        request.setMax_tokens(deepSeekProperties.getMaxTokens());

        List<DeepSeekRequest.Message> messages = new ArrayList<>();

        DeepSeekRequest.Message systemMessage = new DeepSeekRequest.Message();
        systemMessage.setRole("system");
        systemMessage.setContent("你是一个专业的云计算知识学习助手，能够回答关于云计算的各种问题，包括但不限于云计算基础概念、云服务模型（IaaS、PaaS、SaaS）、主流云平台（AWS、Azure、阿里云、腾讯云等）、云原生技术、容器化、微服务、DevOps、云安全、成本优化等方面的知识。请用清晰、易懂的语言回答用户的问题，必要时可以使用Markdown格式进行排版。");

        DeepSeekRequest.Message userMessage = new DeepSeekRequest.Message();
        userMessage.setRole("user");
        userMessage.setContent(message);

        messages.add(systemMessage);
        messages.add(userMessage);

        request.setMessages(messages);

        return request;
    }
}
