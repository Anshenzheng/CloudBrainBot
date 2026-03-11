import { Component, ElementRef, ViewChild, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Message, ChatResponse } from '../../services/chat.service';
import { MarkdownContentComponent } from '../markdown-content/markdown-content.component';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, MarkdownContentComponent],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        <h1>☁️ CloudBrain - 云计算学习助手</h1>
        <p>有任何云计算相关的问题，随时问我！</p>
        <div *ngIf="debugInfo" class="debug-info">
          <small>Debug: {{ debugInfo }}</small>
        </div>
      </div>
      
      <div class="messages-container" #messagesContainer>
        <div *ngIf="messages.length === 0" class="empty-state">
          <div class="empty-icon">💡</div>
          <h3>开始你的云计算学习之旅</h3>
          <p>我可以帮助你解答云计算相关问题，包括：</p>
          <ul>
            <li>• 云计算基础概念（IaaS, PaaS, SaaS）</li>
            <li>• 云服务提供商（AWS, Azure, GCP, 阿里云等）</li>
            <li>• 容器技术（Docker, Kubernetes）</li>
            <li>• 微服务架构</li>
            <li>• 云安全最佳实践</li>
            <li>• 成本优化策略</li>
          </ul>
        </div>
        
        <div *ngFor="let message of messages; let i = index; trackBy: trackByMessageId" 
             class="message-wrapper"
             [ngClass]="{'user-message': message.isUser, 'ai-message': !message.isUser}">
          <div class="message-avatar">
            <span *ngIf="message.isUser">👤</span>
            <span *ngIf="!message.isUser">🤖</span>
          </div>
          <div class="message-content">
            <div class="message-sender">
              {{ message.isUser ? '你' : 'CloudBrain' }}
              <span class="message-time">{{ message.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) }}</span>
            </div>
            <div class="message-text">
              <app-markdown-content *ngIf="!message.isUser" [content]="message.content"></app-markdown-content>
              <span *ngIf="message.isUser">{{ message.content }}</span>
            </div>
          </div>
        </div>
        
        <!-- Loading indicator -->
        <div *ngIf="isLoading" class="message-wrapper ai-message">
          <div class="message-avatar">
            <span>🤖</span>
          </div>
          <div class="message-content">
            <div class="message-sender">
              CloudBrain
            </div>
            <div class="message-text loading">
              <div class="loading-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="input-container">
        <div class="input-wrapper">
          <textarea 
            [(ngModel)]="inputMessage"
            (keydown.enter)="onEnter($event)"
            placeholder="输入你的问题..."
            rows="1"
            [disabled]="isLoading"
            #messageInput
          ></textarea>
          <button 
            (click)="sendMessage()"
            [disabled]="isLoading || !inputMessage.trim()"
            class="send-button"
          >
            <span *ngIf="!isLoading">发送</span>
            <span *ngIf="isLoading" class="sending">思考中...</span>
          </button>
        </div>
        <div class="input-hint">按 Enter 发送，Shift + Enter 换行</div>
      </div>
    </div>
  `,
  styles: [`
    .chat-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      max-width: 900px;
      margin: 0 auto;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .chat-header {
      background: rgba(255, 255, 255, 0.95);
      padding: 20px 30px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .chat-header h1 {
      margin: 0;
      font-size: 24px;
      color: #333;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .chat-header p {
      margin: 8px 0 0 0;
      color: #666;
      font-size: 14px;
    }

    .messages-container {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      background: #f8f9fa;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .empty-icon {
      font-size: 64px;
      margin-bottom: 20px;
    }

    .empty-state h3 {
      font-size: 20px;
      color: #333;
      margin-bottom: 16px;
    }

    .empty-state ul {
      list-style: none;
      padding: 0;
      margin: 20px 0;
      text-align: left;
      max-width: 400px;
      margin: 20px auto;
    }

    .empty-state li {
      padding: 8px 0;
      color: #555;
    }

    .message-wrapper {
      display: flex;
      margin-bottom: 20px;
      gap: 12px;
    }

    .user-message {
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

    .user-message .message-avatar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .ai-message .message-avatar {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    }

    .message-content {
      max-width: 70%;
    }

    .user-message .message-content {
      text-align: right;
    }

    .message-sender {
      font-size: 12px;
      color: #888;
      margin-bottom: 4px;
      font-weight: 500;
    }

    .message-time {
      margin-left: 8px;
      color: #aaa;
      font-weight: normal;
    }

    .message-text {
      padding: 12px 16px;
      border-radius: 12px;
      line-height: 1.6;
      word-wrap: break-word;
      display: inline-block;
      text-align: left;
    }

    .user-message .message-text {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-bottom-right-radius: 4px;
    }

    .ai-message .message-text {
      background: white;
      color: #333;
      border-bottom-left-radius: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      min-width: 100px;
    }

    .loading-indicator {
      display: flex;
      gap: 4px;
      padding: 8px 0;
    }

    .loading-indicator span {
      width: 8px;
      height: 8px;
      background: #667eea;
      border-radius: 50%;
      animation: bounce 1.4s infinite ease-in-out both;
    }

    .loading-indicator span:nth-child(1) { animation-delay: -0.32s; }
    .loading-indicator span:nth-child(2) { animation-delay: -0.16s; }

    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }

    .input-container {
      background: white;
      padding: 20px;
      box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
    }

    .input-wrapper {
      display: flex;
      gap: 12px;
      align-items: flex-end;
    }

    textarea {
      flex: 1;
      padding: 12px 16px;
      border: 2px solid #e1e5e9;
      border-radius: 24px;
      font-size: 14px;
      resize: none;
      outline: none;
      transition: border-color 0.3s;
      font-family: inherit;
      max-height: 120px;
      overflow-y: auto;
    }

    textarea:focus {
      border-color: #667eea;
    }

    textarea:disabled {
      background: #f5f5f5;
      cursor: not-allowed;
    }

    .send-button {
      padding: 12px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 24px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      min-width: 100px;
    }

    .send-button:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .send-button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .sending {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .input-hint {
      font-size: 12px;
      color: #999;
      margin-top: 8px;
      text-align: center;
    }

    ::-webkit-scrollbar {
      width: 8px;
    }

    ::-webkit-scrollbar-track {
      background: #f1f1f1;
    }

    ::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 4px;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: #a1a1a1;
    }
  `]
})
export class ChatComponent {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('messageInput') private messageInput!: ElementRef;

  messages: Message[] = [];
  inputMessage: string = '';
  isLoading: boolean = false;
  debugInfo: string = '';

  constructor(
    private chatService: ChatService,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  onEnter(event: Event) {
    const keyboardEvent = event as KeyboardEvent;
    if (!keyboardEvent.shiftKey) {
      keyboardEvent.preventDefault();
      this.sendMessage();
    }
  }

  trackByMessageId(index: number, message: Message): number {
    return message.id;
  }

  async sendMessage() {
    const trimmedMessage = this.inputMessage.trim();
    if (!trimmedMessage || this.isLoading) return;

    console.log('📤 Sending message:', trimmedMessage);
    this.debugInfo = '正在发送请求...';

    // Add user message
    const userMessage = this.chatService.createUserMessage(trimmedMessage);
    this.messages = [...this.messages, userMessage];
    this.inputMessage = '';
    this.isLoading = true;
    this.scrollToBottom();

    console.log('📤 Using firstValueFrom with HttpClient...');
    try {
      const response = await this.chatService.sendMessageAsync(trimmedMessage);
      console.log('📥 Received response from firstValueFrom:', response);
      this.ngZone.run(() => {
        this.handleResponse(response);
        this.cdr.detectChanges();
      });
    } catch (error) {
      console.error('❌ firstValueFrom error:', error);
      this.ngZone.run(() => {
        this.handleError(error);
        this.cdr.detectChanges();
      });
    }
  }

  private handleResponse(response: ChatResponse) {
    if (response.success) {
      const aiMessage = this.chatService.createAiMessage(response.content);
      this.messages = [...this.messages, aiMessage];
      this.debugInfo = '';
    } else {
      const errorMessage = this.chatService.createAiMessage('错误: ' + response.error);
      this.messages = [...this.messages, errorMessage];
      this.debugInfo = '错误: ' + response.error;
    }
    this.isLoading = false;
    this.scrollToBottom();
  }

  private handleError(error: any) {
    console.error('Handling error:', error);
    let errorMsg = '网络错误';
    if (error instanceof Error) {
      errorMsg = error.message;
    } else if (typeof error === 'string') {
      errorMsg = error;
    } else if (error && error.message) {
      errorMsg = error.message;
    }
    const errorMessage = this.chatService.createAiMessage('错误: ' + errorMsg);
    this.messages = [...this.messages, errorMessage];
    this.debugInfo = '错误: ' + errorMsg;
    this.isLoading = false;
    this.scrollToBottom();
  }

  private scrollToBottom() {
    setTimeout(() => {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = 
          this.messagesContainer.nativeElement.scrollHeight;
      }
    }, 50);
  }
}
