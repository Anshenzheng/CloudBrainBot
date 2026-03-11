import { Component } from '@angular/core';
import { ChatComponent } from './components/chat/chat.component';

@Component({
  selector: 'app-root',
  imports: [ChatComponent],
  template: '<app-chat></app-chat>',
  styles: [`
    :host {
      display: block;
      height: 100vh;
      margin: 0;
      padding: 0;
    }
  `]
})
export class App {
  title = 'CloudBrain';
}
