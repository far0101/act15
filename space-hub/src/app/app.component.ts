import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AlertService } from './core/services';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-shell">
      <app-header></app-header>
      <div class="app-body">
        <nav class="sidebar">
          <a *ngFor="let item of navItems" [routerLink]="item.route" routerLinkActive="active"
             class="nav-item">
            <span class="nav-label">{{ item.label }}</span>
          </a>
        </nav>
        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-shell { display: flex; flex-direction: column; height: 100vh; background: #f5f5f5; }
    .app-body { display: flex; flex: 1; overflow: hidden; }

    .sidebar {
      width: 200px; min-width: 200px;
      background: #fff;
      border-right: 1px solid #e0e0e0;
      padding: 12px 0; display: flex; flex-direction: column; gap: 2px;
    }
    .nav-item {
      display: flex; align-items: center; gap: 10px;
      padding: 12px 20px; color: #666;
      text-decoration: none; font-size: 14px; font-weight: 500;
      border-left: 3px solid transparent;
    }
    .nav-item.active {
      color: #1976d2;
      background: #f0f4ff;
      border-left-color: #1976d2;
    }

    .main-content {
      flex: 1; overflow-y: auto;
      background: #f5f5f5;
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  navItems = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Mapa Orbital', route: '/map' },
    { label: 'Astronautas', route: '/astronauts' },
    { label: 'Comunicaciones', route: '/chat' },
    { label: 'Historial', route: '/history' },
    { label: 'Gestión CRUD', route: '/missions' },
  ];

  private sub?: Subscription;

  constructor(private alertService: AlertService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.sub = this.alertService.newAlert$.subscribe(alert => {
      const prefix = alert.severity === 'critical' ? 'ALERTA: ' : alert.severity === 'warning' ? 'Aviso: ' : '';
      this.snackBar.open(`${prefix}${alert.message}`, 'OK', {
        duration: alert.severity === 'critical' ? 6000 : 3000,
        panelClass: [`snack-${alert.severity}`],
        horizontalPosition: 'right',
        verticalPosition: 'top'
      });
    });
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }
}
