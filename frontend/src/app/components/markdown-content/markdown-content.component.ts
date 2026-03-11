import { Component, Input, OnInit, OnChanges, SimpleChanges, SecurityContext } from '@angular/core';
import { marked } from 'marked';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-markdown-content',
  standalone: true,
  imports: [CommonModule],
  template: `<div [innerHTML]="safeContent" class="markdown-content"></div>`,
  styles: [`
    .markdown-content {
      line-height: 1.6;
    }
    .markdown-content code {
      background-color: #f4f4f4;
      padding: 2px 6px;
      border-radius: 4px;
      font-family: monospace;
      font-size: 0.9em;
    }
    .markdown-content pre {
      background-color: #f4f4f4;
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
    }
    .markdown-content pre code {
      background-color: transparent;
      padding: 0;
    }
    .markdown-content ul, .markdown-content ol {
      padding-left: 20px;
      margin: 8px 0;
    }
    .markdown-content li {
      margin: 4px 0;
    }
    .markdown-content strong {
      font-weight: bold;
    }
    .markdown-content em {
      font-style: italic;
    }
    .markdown-content h1, .markdown-content h2, .markdown-content h3 {
      margin: 16px 0 8px 0;
      font-weight: bold;
    }
    .markdown-content h1 { font-size: 1.5em; }
    .markdown-content h2 { font-size: 1.3em; }
    .markdown-content h3 { font-size: 1.1em; }
    .markdown-content p {
      margin: 8px 0;
    }
    .markdown-content blockquote {
      border-left: 4px solid #ccc;
      padding-left: 12px;
      margin: 8px 0;
      color: #666;
    }
    .markdown-content a {
      color: #007bff;
      text-decoration: none;
    }
    .markdown-content a:hover {
      text-decoration: underline;
    }
    .markdown-content table {
      border-collapse: collapse;
      width: 100%;
      margin: 8px 0;
    }
    .markdown-content th, .markdown-content td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }
    .markdown-content th {
      background-color: #f4f4f4;
    }
  `]
})
export class MarkdownContentComponent implements OnInit, OnChanges {
  @Input() content: string = '';
  safeContent: SafeHtml = '';

  constructor(private sanitizer: DomSanitizer) {}

  async ngOnInit() {
    await this.renderMarkdown();
  }

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['content']) {
      await this.renderMarkdown();
    }
  }

  private async renderMarkdown() {
    if (this.content) {
      try {
        console.log('📝 Rendering markdown:', this.content.substring(0, 100));
        const html = await marked(this.content, {
          breaks: true,
          gfm: true
        });
        console.log('📝 Rendered HTML:', html.substring(0, 100));
        this.safeContent = this.sanitizer.sanitize(SecurityContext.HTML, html) || '';
        console.log('📝 Safe content set');
      } catch (e) {
        console.error('❌ Markdown render error:', e);
        this.safeContent = this.content;
      }
    }
  }
}
