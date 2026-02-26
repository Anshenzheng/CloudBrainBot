package com.cloudbot.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "ai.model")
public class AiModelConfig {
    
    // DeepSeek API配置
    private String apiKey = "";
    private String apiUrl = "https://api.deepseek.com/v1/chat/completions";
    private String model = "deepseek-chat";
    
    // 备用OpenAI配置
    private String openaiApiKey = "";
    private String openaiApiUrl = "https://api.openai.com/v1/chat/completions";
    private String openaiModel = "gpt-3.5-turbo";
    
    // 默认使用哪个模型: "deepseek" 或 "openai"
    private String provider = "deepseek";
    
    public String getApiKey() {
        return apiKey;
    }
    
    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }
    
    public String getApiUrl() {
        return apiUrl;
    }
    
    public void setApiUrl(String apiUrl) {
        this.apiUrl = apiUrl;
    }
    
    public String getModel() {
        return model;
    }
    
    public void setModel(String model) {
        this.model = model;
    }
    
    public String getOpenaiApiKey() {
        return openaiApiKey;
    }
    
    public void setOpenaiApiKey(String openaiApiKey) {
        this.openaiApiKey = openaiApiKey;
    }
    
    public String getOpenaiApiUrl() {
        return openaiApiUrl;
    }
    
    public void setOpenaiApiUrl(String openaiApiUrl) {
        this.openaiApiUrl = openaiApiUrl;
    }
    
    public String getOpenaiModel() {
        return openaiModel;
    }
    
    public void setOpenaiModel(String openaiModel) {
        this.openaiModel = openaiModel;
    }
    
    public String getProvider() {
        return provider;
    }
    
    public void setProvider(String provider) {
        this.provider = provider;
    }
}
