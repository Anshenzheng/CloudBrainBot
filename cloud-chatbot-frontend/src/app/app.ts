import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { marked } from 'marked';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HttpClientModule, FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('云计算智能学习助手');
  protected messages = signal<Message[]>([]);
  protected inputMessage = signal('');
  protected isLoading = signal(false);

  constructor(private http: HttpClient) {}

  async sendMessage() {
    const content = this.inputMessage().trim();
    if (!content || this.isLoading()) return;

    this.messages.update(messages => [...messages, {
      role: 'user',
      content,
      timestamp: new Date()
    }]);

    this.inputMessage.set('');
    this.isLoading.set(true);

    try {
      const response = await this.http.post<{ content: string }>('http://localhost:8080/api/chat', {
        message: content
      }).toPromise();

      if (response?.content) {
        this.messages.update(messages => [...messages, {
          role: 'assistant',
          content: response.content,
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      console.error('Error:', error);
      this.messages.update(messages => [...messages, {
        role: 'assistant',
        content: '抱歉，发生了错误，请稍后重试。',
        timestamp: new Date()
      }]);
    } finally {
      this.isLoading.set(false);
    }
  }

  renderMarkdown(content: string): string {
    return marked.parse(content) as string;
  }

  handleKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
