import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, ChatResponse } from '../../services/chat.service';
import { MarkdownPipe } from '../../pipes/markdown.pipe';

interface Message {
  content: string;
  isUser: boolean;
  timestamp: Date;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, MarkdownPipe],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent {
  messages: Message[] = [];
  userInput: string = '';
  isLoading: boolean = false;

  constructor(private chatService: ChatService) {
    this.addWelcomeMessage();
  }

  private addWelcomeMessage(): void {
    this.messages.push({
      content: '你好！我是云计算知识助手，专门帮助你学习和解答云计算相关的问题。\n\n我可以帮你：\n- 解答云计算基础概念\n- 介绍主流云服务商的产品\n- 解释云架构设计最佳实践\n- 回答云安全、成本优化等问题\n\n请问有什么我可以帮助你的吗？',
      isUser: false,
      timestamp: new Date()
    });
  }

  sendMessage(): void {
    const message = this.userInput.trim();
    if (!message || this.isLoading) {
      return;
    }

    this.messages.push({
      content: message,
      isUser: true,
      timestamp: new Date()
    });

    this.userInput = '';
    this.isLoading = true;

    this.chatService.sendMessage(message).subscribe({
      next: (response: ChatResponse) => {
        this.isLoading = false;
        if (response.success && response.reply) {
          this.messages.push({
            content: response.reply,
            isUser: false,
            timestamp: new Date()
          });
        } else {
          this.messages.push({
            content: response.error || '抱歉，发生了未知错误，请稍后重试。',
            isUser: false,
            timestamp: new Date()
          });
        }
        this.scrollToBottom();
      },
      error: (error: Error) => {
        this.isLoading = false;
        this.messages.push({
          content: `抱歉，连接服务器失败：${error.message}`,
          isUser: false,
          timestamp: new Date()
        });
        this.scrollToBottom();
      }
    });
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const container = document.querySelector('.chat-messages');
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }, 0);
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  }
}
