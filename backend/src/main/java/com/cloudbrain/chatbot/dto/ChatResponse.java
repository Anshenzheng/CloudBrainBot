package com.cloudbrain.chatbot.dto;

public class ChatResponse {

    private String content;
    private boolean success;
    private String errorMessage;

    public ChatResponse() {
    }

    public ChatResponse(String content) {
        this.content = content;
        this.success = true;
    }

    public static ChatResponse success(String content) {
        return new ChatResponse(content);
    }

    public static ChatResponse error(String errorMessage) {
        ChatResponse response = new ChatResponse();
        response.setSuccess(false);
        response.setErrorMessage(errorMessage);
        return response;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }
}
