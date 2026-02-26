import { Component } from '@angular/core';
import { ChatComponent } from './components/chat/chat.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ChatComponent],
  template: `
    <div class="app-container">
      <header class="app-header">
        <h1>☁️ 云计算智能助手</h1>
        <p>您的云计算学习答疑专家</p>
      </header>
      <main class="app-main">
        <app-chat></app-chat>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    
    .app-header {
      text-align: center;
      padding: 20px;
      color: white;
      
      h1 {
        font-size: 28px;
        margin-bottom: 8px;
        font-weight: 600;
      }
      
      p {
        font-size: 14px;
        opacity: 0.9;
      }
    }
    
    .app-main {
      flex: 1;
      padding: 0 20px 20px;
      overflow: hidden;
    }
  `]
})
export class AppComponent {}
