import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Message } from './chat.service';
import { marked } from 'marked';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        <h1>☁️ 云计算知识助手</h1>
        <p>有问必答，助你掌握云技能</p>
      </div>

      <div class="chat-messages" #messageContainer>
        @for (msg of messages; track msg.id) {
          <div class="message-wrapper" [ngClass]="msg.type">
            <div class="message-avatar">
              @if (msg.type === 'user') {
                <span>👤</span>
              } @else {
                <span>☁️</span>
              }
            </div>
            <div class="message-bubble" [ngClass]="msg.type">
              @if (msg.type === 'ai') {
                <div class="markdown-content" [innerHTML]="renderMarkdown(msg.content)"></div>
              } @else {
                <span>{{ msg.content }}</span>
              }
            </div>
          </div>
        }
        @if (isLoading) {
          <div class="message-wrapper ai">
            <div class="message-avatar"><span>☁️</span></div>
            <div class="message-bubble ai loading">
              <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        }
      </div>

      <div class="chat-input">
        <input
          type="text"
          [(ngModel)]="inputMessage"
          (keyup.enter)="sendMessage()"
          placeholder="输入你的问题..."
          [disabled]="isLoading"
        />
        <button (click)="sendMessage()" [disabled]="isLoading || !inputMessage.trim()">
          {{ isLoading ? '等待回复...' : '发送' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
    }

    .chat-container {
      max-width: 900px;
      margin: 0 auto;
      height: 100vh;
      display: flex;
      flex-direction: column;
      background: #f8fafc;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .chat-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px 30px;
      text-align: center;
    }

    .chat-header h1 {
      margin: 0 0 5px 0;
      font-size: 24px;
    }

    .chat-header p {
      margin: 0;
      opacity: 0.9;
      font-size: 14px;
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      background: #e8ecf1;
    }

    .message-wrapper {
      display: flex;
      margin-bottom: 16px;
      gap: 12px;
    }

    .message-wrapper.user {
      flex-direction: row-reverse;
    }

    .message-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      flex-shrink: 0;
    }

    .message-wrapper.user .message-avatar {
      background: #667eea;
    }

    .message-wrapper.ai .message-avatar {
      background: #10b981;
    }

    .message-bubble {
      max-width: 70%;
      padding: 12px 16px;
      border-radius: 18px;
      line-height: 1.6;
      word-wrap: break-word;
    }

    .message-bubble.user {
      background: #667eea;
      color: white;
      border-bottom-right-radius: 4px;
    }

    .message-bubble.ai {
      background: white;
      color: #1f2937;
      border-bottom-left-radius: 4px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    .message-bubble.loading {
      padding: 16px 20px;
    }

    .typing-indicator {
      display: flex;
      gap: 4px;
    }

    .typing-indicator span {
      width: 8px;
      height: 8px;
      background: #9ca3af;
      border-radius: 50%;
      animation: typing 1.4s infinite ease-in-out both;
    }

    .typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
    .typing-indicator span:nth-child(2) { animation-delay: -0.16s; }

    @keyframes typing {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
      40% { transform: scale(1); opacity: 1; }
    }

    .chat-input {
      display: flex;
      padding: 16px 20px;
      background: white;
      border-top: 1px solid #e5e7eb;
      gap: 12px;
    }

    .chat-input input {
      flex: 1;
      padding: 12px 16px;
      border: 2px solid #e5e7eb;
      border-radius: 24px;
      font-size: 15px;
      outline: none;
      transition: border-color 0.2s;
    }

    .chat-input input:focus {
      border-color: #667eea;
    }

    .chat-input input:disabled {
      background: #f3f4f6;
      cursor: not-allowed;
    }

    .chat-input button {
      padding: 12px 28px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 24px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.2s, transform 0.1s;
    }

    .chat-input button:hover:not(:disabled) {
      opacity: 0.9;
    }

    .chat-input button:active:not(:disabled) {
      transform: scale(0.97);
    }

    .chat-input button:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }

    .markdown-content {
      line-height: 1.8;
    }

    .markdown-content :first-child {
      margin-top: 0;
    }

    .markdown-content :last-child {
      margin-bottom: 0;
    }

    .markdown-content h1,
    .markdown-content h2,
    .markdown-content h3,
    .markdown-content h4 {
      margin-top: 16px;
      margin-bottom: 8px;
      color: #374151;
    }

    .markdown-content h1 { font-size: 1.5em; }
    .markdown-content h2 { font-size: 1.3em; }
    .markdown-content h3 { font-size: 1.15em; }
    .markdown-content h4 { font-size: 1em; }

    .markdown-content code {
      background: #f3f4f6;
      padding: 2px 6px;
      border-radius: 4px;
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 0.9em;
      color: #e83e8c;
    }

    .markdown-content pre {
      background: #1f2937;
      color: #e5e7eb;
      padding: 12px 16px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 12px 0;
    }

    .markdown-content pre code {
      background: none;
      padding: 0;
      color: inherit;
    }

    .markdown-content blockquote {
      border-left: 3px solid #667eea;
      margin: 12px 0;
      padding: 4px 12px;
      background: #f1f5f9;
      margin-left: 0;
    }

    .markdown-content ul,
    .markdown-content ol {
      padding-left: 20px;
      margin: 8px 0;
    }

    .markdown-content li {
      margin-bottom: 4px;
    }

    .markdown-content table {
      border-collapse: collapse;
      width: 100%;
      margin: 12px 0;
    }

    .markdown-content th,
    .markdown-content td {
      border: 1px solid #e5e7eb;
      padding: 8px 12px;
      text-align: left;
    }

    .markdown-content th {
      background: #f1f5f9;
      font-weight: 600;
    }

    .markdown-content a {
      color: #667eea;
      text-decoration: none;
    }

    .markdown-content a:hover {
      text-decoration: underline;
    }

    .markdown-content strong {
      color: #374151;
    }

    .markdown-content hr {
      border: none;
      border-top: 1px solid #e5e7eb;
      margin: 16px 0;
    }

    @media (max-width: 768px) {
      .chat-container {
        height: 100vh;
        max-width: 100%;
      }

      .message-bubble {
        max-width: 85%;
      }
    }
  `]
})
export class AppComponent implements AfterViewChecked {

  @ViewChild('messageContainer') private messageContainer!: ElementRef;

  messages: Message[] = [];
  inputMessage = '';
  isLoading = false;
  private shouldScroll = false;
  private messageId = 0;

  constructor(private chatService: ChatService) {}

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  sendMessage() {
    if (!this.inputMessage.trim() || this.isLoading) return;

    const userMessage: Message = {
      id: ++this.messageId,
      content: this.inputMessage.trim(),
      type: 'user',
      timestamp: new Date()
    };

    this.messages.push(userMessage);
    this.inputMessage = '';
    this.isLoading = true;
    this.shouldScroll = true;

    this.chatService.sendMessage(userMessage.content).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          const aiMessage: Message = {
            id: ++this.messageId,
            content: response.content,
            type: 'ai',
            timestamp: new Date()
          };
          this.messages.push(aiMessage);
        } else {
          const errorMessage: Message = {
            id: ++this.messageId,
            content: '抱歉，发生了错误：' + (response.errorMessage || '未知错误'),
            type: 'ai',
            timestamp: new Date()
          };
          this.messages.push(errorMessage);
        }
        this.shouldScroll = true;
      },
      error: (error) => {
        this.isLoading = false;
        const errorMessage: Message = {
          id: ++this.messageId,
          content: '网络错误，请检查后端服务是否正常运行',
          type: 'ai',
          timestamp: new Date()
        };
        this.messages.push(errorMessage);
        this.shouldScroll = true;
        console.error('Error:', error);
      }
    });
  }

  renderMarkdown(content: string): string {
    try {
      return marked(content) as string;
    } catch (e) {
      return content;
    }
  }

  private scrollToBottom(): void {
    try {
      const element = this.messageContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    } catch (err) {}
  }
}
