import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { ChatService } from '../../core/services';
import { ChatMessage } from '../../core/models';

@Component({
  selector: 'app-chat',
  template: `
    <div class="chat-container">
      <h1 class="page-title">Comunicaciones</h1>
      <mat-card class="card chat-card">
        <div class="messages-area" #messagesArea>
          <div class="empty-state" *ngIf="messages.length === 0">
            <p>Canal de comunicación abierto. Envía un mensaje a la tripulación.</p>
          </div>
          <div *ngFor="let msg of messages" class="message" [ngClass]="'msg-' + msg.type">
            <div class="msg-bubble">
              <span class="msg-sender">{{ msg.sender }}</span>
              <p class="msg-content">{{ msg.content }}</p>
              <span class="msg-time">{{ msg.timestamp | date:'HH:mm:ss' }}</span>
            </div>
          </div>
        </div>
        <div class="input-area">
          <mat-form-field appearance="outline" class="msg-input">
            <mat-label>Mensaje al equipo</mat-label>
            <input matInput [(ngModel)]="newMessage" (keyup.enter)="send()"
                   placeholder="Escribe tu mensaje...">
          </mat-form-field>
          <button mat-fab color="primary" (click)="send()" [disabled]="!newMessage.trim()">
            <mat-icon>send</mat-icon>
          </button>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .chat-container { padding: 24px; max-width: 900px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 600; color: #333; margin-bottom: 20px; }
    .card {
      background: #fff !important; border: 1px solid #e0e0e0 !important;
      border-radius: 12px !important; color: #333 !important;
    }
    .chat-card { display: flex !important; flex-direction: column; height: 70vh; }
    .messages-area {
      flex: 1; overflow-y: auto; padding: 20px;
      display: flex; flex-direction: column; gap: 12px;
    }
    .empty-state { text-align: center; margin: auto; color: #999; }
    .message { display: flex; }
    .msg-sent { justify-content: flex-end; }
    .msg-received { justify-content: flex-start; }
    .msg-bubble { max-width: 70%; padding: 12px 16px; border-radius: 12px; }
    .msg-sent .msg-bubble {
      background: #1976d2; color: #fff;
      border-bottom-right-radius: 4px;
    }
    .msg-received .msg-bubble {
      background: #f5f5f5; color: #333;
      border-bottom-left-radius: 4px;
    }
    .msg-sender { font-size: 11px; font-weight: 600; display: block; margin-bottom: 4px; }
    .msg-sent .msg-sender { color: rgba(255,255,255,0.7); }
    .msg-received .msg-sender { color: #1976d2; }
    .msg-content { margin: 0; font-size: 14px; line-height: 1.5; }
    .msg-time { font-size: 10px; opacity: 0.5; display: block; text-align: right; margin-top: 4px; }

    .input-area {
      display: flex; align-items: center; gap: 12px;
      padding: 16px 20px; border-top: 1px solid #e0e0e0;
    }
    .msg-input { flex: 1; }
  `]
})
export class ChatComponent implements OnInit, OnDestroy {
  @ViewChild('messagesArea') messagesArea!: ElementRef;
  messages: ChatMessage[] = [];
  newMessage = '';
  private sub?: Subscription;

  constructor(private chatService: ChatService) {}

  ngOnInit(): void {
    this.sub = this.chatService.messages$.subscribe(msgs => {
      this.messages = msgs;
      setTimeout(() => this.scrollToBottom(), 50);
    });
  }

  send(): void {
    if (!this.newMessage.trim()) return;
    this.chatService.sendMessage(this.newMessage.trim());
    this.newMessage = '';
  }

  private scrollToBottom(): void {
    if (this.messagesArea) {
      const el = this.messagesArea.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }
}
