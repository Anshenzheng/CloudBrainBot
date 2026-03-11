package com.cloudbrain.chatbot.dto;

public class ChatResponse {
    private String content;
    private boolean success;
    private String error;

    public ChatResponse(String content) {
        this.content = content;
        this.success = true;
    }

    public ChatResponse(String error, boolean success) {
        this.error = error;
        this.success = success;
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

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
