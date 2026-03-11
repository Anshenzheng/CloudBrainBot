import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  content: string;
  success: boolean;
  error?: string;
}

export interface Message {
  id: number;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = 'http://localhost:8080/api/chat';
  private messageId = 0;

  constructor(private http: HttpClient) { }

  // Primary method using HttpClient Observable (Angular standard way)
  sendMessage(message: string): Observable<ChatResponse> {
    console.log('📤 Sending message via HttpClient Observable:', message);
    return this.http.post<ChatResponse>(this.apiUrl, { message })
      .pipe(
        tap({
          next: (response) => console.log('📥 HttpClient response:', response),
          error: (error) => console.error('❌ HttpClient error:', error)
        })
      );
  }

  // Helper method to use Observable as Promise
  async sendMessageAsync(message: string): Promise<ChatResponse> {
    return firstValueFrom(this.sendMessage(message));
  }

  createUserMessage(content: string): Message {
    return {
      id: ++this.messageId,
      content,
      isUser: true,
      timestamp: new Date()
    };
  }

  createAiMessage(content: string): Message {
    return {
      id: ++this.messageId,
      content,
      isUser: false,
      timestamp: new Date()
    };
  }

  // Method using HttpClient with Observable subscription
  sendMessageUsingHttpClient(message: string) {
    console.log('📤 sendMessageUsingHttpClient:', message);
    return this.http.post<ChatResponse>(this.apiUrl, { message });
  }

  // Test method using native Fetch API
  async sendMessageUsingFetch(message: string): Promise<ChatResponse> {
    console.log('📤 Sending message via Fetch API:', message);
    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message })
      });
      console.log('📥 Fetch API response status:', response.status);
      const data = await response.json();
      console.log('📥 Fetch API response data:', data);
      return data;
    } catch (error) {
      console.error('❌ Fetch API error:', error);
      throw error;
    }
  }
}