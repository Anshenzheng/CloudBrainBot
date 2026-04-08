package com.cloudbrain.chatbot.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Data
@ConfigurationProperties(prefix = "deepseek.api")
public class DeepSeekProperties {
    private String key;
    private String url;
    private String model;
    private Integer maxTokens;
    private Double temperature;
}
