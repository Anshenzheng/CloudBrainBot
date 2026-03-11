package com.cloudbrain.chatbot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

import com.cloudbrain.chatbot.config.DeepSeekProperties;

@SpringBootApplication
@EnableConfigurationProperties(DeepSeekProperties.class)
public class CloudBrainChatbotApplication {

	public static void main(String[] args) {
		SpringApplication.run(CloudBrainChatbotApplication.class, args);
	}

}
