package com.cloudbrain.chatbot;

import com.cloudbrain.chatbot.config.DeepSeekProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(DeepSeekProperties.class)
public class CloudBrainBotApplication {
    public static void main(String[] args) {
        SpringApplication.run(CloudBrainBotApplication.class, args);
    }
}
