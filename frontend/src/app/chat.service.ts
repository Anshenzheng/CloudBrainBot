import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  content: string;
  success: boolean;
  errorMessage?: string;
}

export interface Message {
  id: number;
  content: string;
  type: 'user' | 'ai';
  timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class ChatService {

  constructor(private http: HttpClient) {}

  sendMessage(message: string): Observable<ChatResponse> {
    const request: ChatRequest = { message };
    return this.http.post<ChatResponse>(`${environment.apiBaseUrl}/chat`, request);
  }
}
