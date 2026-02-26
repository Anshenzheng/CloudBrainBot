package com.cloudbot.service;

import com.cloudbot.config.AiModelConfig;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

@Service
public class AiChatService {
    
    private final AiModelConfig config;
    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    
    // 系统提示词，定义AI助手的角色
    private static final String SYSTEM_PROMPT = """
        你是一位专业的云计算学习助手，专注于帮助用户学习云计算相关知识。
        
        你的专长领域包括：
        1. 主流云平台：AWS、Azure、Google Cloud、阿里云、腾讯云等
        2. 容器技术：Docker、Kubernetes、容器编排
        3. DevOps实践：CI/CD、Jenkins、GitLab CI、GitHub Actions
        4. 基础设施即代码：Terraform、CloudFormation、Ansible
        5. 监控与日志：Prometheus、Grafana、ELK Stack
        6. 云原生架构：微服务、服务网格、Serverless
        7. 云安全与合规
        
        回答特点：
        - 使用中文回答
        - 结构清晰，适当使用Markdown格式
        - 提供实用的代码示例和命令
        - 解释概念时由浅入深
        - 鼓励用户动手实践
        """;
    
    public AiChatService(AiModelConfig config) {
        this.config = config;
        this.webClient = WebClient.builder().build();
        this.objectMapper = new ObjectMapper();
    }
    
    public String chat(String userMessage) {
        try {
            if ("openai".equalsIgnoreCase(config.getProvider())) {
                return callOpenAi(userMessage);
            } else {
                return callDeepSeek(userMessage);
            }
        } catch (WebClientResponseException e) {
            return "调用AI服务失败: " + e.getResponseBodyAsString();
        } catch (Exception e) {
            return "发生错误: " + e.getMessage();
        }
    }
    
    private String callDeepSeek(String userMessage) {
        String apiKey = config.getApiKey();
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return "错误：DeepSeek API密钥未配置。请在application.yml中配置 ai.model.api-key";
        }
        
        // 构建请求体
        ObjectNode requestBody = objectMapper.createObjectNode();
        requestBody.put("model", config.getModel());
        
        ArrayNode messages = requestBody.putArray("messages");
        
        // 系统消息
        ObjectNode systemMessage = messages.addObject();
        systemMessage.put("role", "system");
        systemMessage.put("content", SYSTEM_PROMPT);
        
        // 用户消息
        ObjectNode userMsg = messages.addObject();
        userMsg.put("role", "user");
        userMsg.put("content", userMessage);
        
        requestBody.put("temperature", 0.7);
        requestBody.put("max_tokens", 2000);
        
        String response = webClient.post()
                .uri(config.getApiUrl())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .bodyValue(requestBody.toString())
                .retrieve()
                .bodyToMono(String.class)
                .block();
        
        return extractContentFromResponse(response);
    }
    
    private String callOpenAi(String userMessage) {
        String apiKey = config.getOpenaiApiKey();
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return "错误：OpenAI API密钥未配置。请在application.yml中配置 ai.model.openai-api-key";
        }
        
        // 构建请求体
        ObjectNode requestBody = objectMapper.createObjectNode();
        requestBody.put("model", config.getOpenaiModel());
        
        ArrayNode messages = requestBody.putArray("messages");
        
        // 系统消息
        ObjectNode systemMessage = messages.addObject();
        systemMessage.put("role", "system");
        systemMessage.put("content", SYSTEM_PROMPT);
        
        // 用户消息
        ObjectNode userMsg = messages.addObject();
        userMsg.put("role", "user");
        userMsg.put("content", userMessage);
        
        requestBody.put("temperature", 0.7);
        requestBody.put("max_tokens", 2000);
        
        String response = webClient.post()
                .uri(config.getOpenaiApiUrl())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .bodyValue(requestBody.toString())
                .retrieve()
                .bodyToMono(String.class)
                .block();
        
        return extractContentFromResponse(response);
    }
    
    private String extractContentFromResponse(String response) {
        try {
            JsonNode root = objectMapper.readTree(response);
            
            // DeepSeek和OpenAI的响应格式相同
            if (root.has("choices") && root.get("choices").isArray() && root.get("choices").size() > 0) {
                JsonNode firstChoice = root.get("choices").get(0);
                if (firstChoice.has("message") && firstChoice.get("message").has("content")) {
                    return firstChoice.get("message").get("content").asText();
                }
            }
            
            return "无法解析AI响应";
        } catch (Exception e) {
            return "解析响应失败: " + e.getMessage();
        }
    }
}
