import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  template: `
    <mat-toolbar class="header-toolbar">
      <div class="header-left">
        <span class="title">SPACE HUB</span>
        <span class="subtitle">Centro de Control de Misiones</span>
      </div>
      <div class="header-right">
        <span class="status-dot"></span>
        <span class="status-text">SISTEMAS ONLINE</span>
      </div>
    </mat-toolbar>
  `,
  styles: [`
    .header-toolbar {
      background: #fff;
      color: #333;
      padding: 0 24px;
      height: 60px;
      display: flex;
      justify-content: space-between;
      border-bottom: 1px solid #e0e0e0;
    }
    .header-left { display: flex; align-items: center; gap: 12px; }
    .title {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 2px;
      color: #333;
    }
    .subtitle {
      font-size: 12px;
      color: #999;
      letter-spacing: 1px;
    }
    .header-right { display: flex; align-items: center; gap: 8px; }
    .status-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: #4caf50;
    }
    .status-text { font-size: 11px; letter-spacing: 1px; color: #888; }
  `]
})
export class HeaderComponent { }
