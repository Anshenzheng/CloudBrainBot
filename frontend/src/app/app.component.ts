import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from './services/chat.service';
import { ChatMessage } from './models/chat.model';
import { MarkdownPipe } from './pipes/markdown.pipe';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, MarkdownPipe],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'CloudBrainBot';
  messages: ChatMessage[] = [];
  userInput = '';
  isLoading = false;

  constructor(private chatService: ChatService) {
    this.addWelcomeMessage();
  }

  private addWelcomeMessage(): void {
    this.messages.push({
      role: 'assistant',
      content: '你好！我是 CloudBrainBot，你的云计算知识助手。\n\n我可以帮助你：\n- 解答云计算相关问题\n- 解释云服务概念（如 AWS、Azure、GCP 等）\n- 讲解容器化、微服务、Serverless 等技术\n- 提供学习建议和资源推荐\n\n请问有什么我可以帮助你的吗？',
      timestamp: new Date()
    });
  }

  sendMessage(): void {
    const trimmedInput = this.userInput.trim();
    if (!trimmedInput || this.isLoading) {
      return;
    }

    const userMessage: ChatMessage = {
      role: 'user',
      content: trimmedInput,
      timestamp: new Date()
    };

    this.messages.push(userMessage);
    this.userInput = '';
    this.isLoading = true;

    this.chatService.sendMessage(trimmedInput).subscribe({
      next: (response) => {
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: response.content,
          timestamp: new Date()
        };
        this.messages.push(assistantMessage);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error sending message:', error);
        const errorMessage: ChatMessage = {
          role: 'assistant',
          content: '抱歉，发生了错误，请稍后再试。',
          timestamp: new Date()
        };
        this.messages.push(errorMessage);
        this.isLoading = false;
      }
    });
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  formatTime(timestamp: Date): string {
    return timestamp.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
