import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { marked } from 'marked';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isHtml?: boolean;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container">
      <div class="messages-area" #messagesContainer>
        <div class="welcome-message" *ngIf="messages.length === 0">
          <div class="welcome-icon">☁️</div>
          <h2>欢迎使用云计算智能助手</h2>
          <p>我可以帮您解答云计算相关的问题，包括：</p>
          <ul>
            <li>AWS、Azure、阿里云等云服务平台</li>
            <li>Docker、Kubernetes 容器技术</li>
            <li>DevOps 和 CI/CD 实践</li>
            <li>云原生架构设计</li>
            <li>服务器less计算</li>
          </ul>
          <p class="hint">请在下方输入您的问题，我会尽力为您解答！</p>
        </div>
        
        <div 
          *ngFor="let message of messages" 
          class="message-wrapper"
          [class.user-message]="message.role === 'user'"
          [class.assistant-message]="message.role === 'assistant'"
        >
          <div class="message-avatar">
            {{ message.role === 'user' ? '👤' : '☁️' }}
          </div>
          <div class="message-content">
            <div 
              class="message-bubble"
              [class.markdown-body]="message.role === 'assistant'"
              [innerHTML]="message.isHtml ? message.content : message.content"
            ></div>
          </div>
        </div>
        
        <div class="typing-indicator" *ngIf="isLoading">
          <div class="message-avatar">☁️</div>
          <div class="typing-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
      
      <div class="input-area">
        <div class="input-wrapper">
          <textarea
            [(ngModel)]="userInput"
            (keydown)="onKeyDown($event)"
            placeholder="请输入您的问题..."
            rows="1"
            #messageInput
          ></textarea>
          <button 
            class="send-btn"
            (click)="sendMessage()"
            [disabled]="!userInput.trim() || isLoading"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: white;
      border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    
    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      scroll-behavior: smooth;
    }
    
    .welcome-message {
      text-align: center;
      padding: 40px 20px;
      color: #333;
      
      .welcome-icon {
        font-size: 64px;
        margin-bottom: 20px;
      }
      
      h2 {
        font-size: 24px;
        margin-bottom: 16px;
        color: #667eea;
      }
      
      p {
        margin-bottom: 16px;
        color: #666;
      }
      
      ul {
        list-style: none;
        margin: 20px 0;
        
        li {
          padding: 8px;
          color: #555;
          &:before {
            content: "✓ ";
            color: #667eea;
            font-weight: bold;
          }
        }
      }
      
      .hint {
        margin-top: 30px;
        padding: 15px;
        background: #f8f9fa;
        border-radius: 8px;
        color: #888;
      }
    }
    
    .message-wrapper {
      display: flex;
      margin-bottom: 20px;
      animation: fadeIn 0.3s ease;
      
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      
      &.user-message {
        flex-direction: row-reverse;
        
        .message-content {
          align-items: flex-end;
        }
        
        .message-bubble {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 18px 18px 4px 18px;
        }
      }
      
      &.assistant-message {
        .message-bubble {
          background: #f1f3f4;
          color: #333;
          border-radius: 18px 18px 18px 4px;
        }
      }
    }
    
    .message-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;
      margin: 0 12px;
    }
    
    .message-content {
      display: flex;
      flex-direction: column;
      max-width: 70%;
    }
    
    .message-bubble {
      padding: 12px 16px;
      word-wrap: break-word;
      line-height: 1.5;
    }
    
    .typing-indicator {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
      
      .typing-dots {
        display: flex;
        align-items: center;
        padding: 12px 16px;
        background: #f1f3f4;
        border-radius: 18px;
        margin-left: 12px;
        
        span {
          width: 8px;
          height: 8px;
          background: #999;
          border-radius: 50%;
          margin: 0 3px;
          animation: typing 1.4s infinite;
          
          &:nth-child(2) { animation-delay: 0.2s; }
          &:nth-child(3) { animation-delay: 0.4s; }
        }
      }
    }
    
    @keyframes typing {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-10px); }
    }
    
    .input-area {
      padding: 20px;
      border-top: 1px solid #e8e8e8;
      background: #fafafa;
    }
    
    .input-wrapper {
      display: flex;
      align-items: flex-end;
      background: white;
      border-radius: 24px;
      padding: 8px 8px 8px 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      border: 1px solid #e8e8e8;
      
      textarea {
        flex: 1;
        border: none;
        outline: none;
        resize: none;
        font-size: 15px;
        line-height: 1.5;
        max-height: 120px;
        padding: 8px 0;
        font-family: inherit;
        
        &::placeholder {
          color: #999;
        }
      }
      
      .send-btn {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: none;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
        flex-shrink: 0;
        
        svg {
          width: 18px;
          height: 18px;
        }
        
        &:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        
        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }
    }
  `]
})
export class ChatComponent implements OnInit {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;
  
  messages: Message[] = [];
  userInput = '';
  isLoading = false;
  private apiUrl = 'http://localhost:8080/api/chat';
  
  constructor(private http: HttpClient) {}
  
  ngOnInit() {
    marked.setOptions({
      breaks: true,
      gfm: true
    });
  }
  
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
  
  async sendMessage() {
    const message = this.userInput.trim();
    if (!message || this.isLoading) return;
    
    // 添加用户消息
    this.messages.push({
      role: 'user',
      content: message
    });
    
    this.userInput = '';
    this.adjustTextareaHeight();
    this.scrollToBottom();
    
    // 发送请求
    this.isLoading = true;
    
    try {
      const response = await this.http.post<{content: string}>(this.apiUrl, {
        message: message
      }).toPromise();
      
      // 解析Markdown
      const htmlContent = await marked.parse(response?.content || '抱歉，我没有理解您的问题。');
      
      this.messages.push({
        role: 'assistant',
        content: htmlContent,
        isHtml: true
      });
    } catch (error) {
      this.messages.push({
        role: 'assistant',
        content: '抱歉，服务暂时不可用，请稍后重试。',
        isHtml: false
      });
    } finally {
      this.isLoading = false;
      this.scrollToBottom();
    }
  }
  
  private scrollToBottom() {
    setTimeout(() => {
      const container = this.messagesContainer.nativeElement;
      container.scrollTop = container.scrollHeight;
    }, 100);
  }
  
  private adjustTextareaHeight() {
    const textarea = this.messageInput.nativeElement;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  }
}
