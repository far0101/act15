import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Subscription, map } from 'rxjs';
import { MissionService, AlertService } from '../../core/services';
import { Mission, SpaceAlert } from '../../core/models';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <h1 class="page-title">Panel de Control</h1>

      <div class="stats-row">
        <div class="stat-card" *ngFor="let stat of stats">
          <div class="stat-info">
            <span class="stat-value">{{ stat.value }}</span>
            <span class="stat-label">{{ stat.label }}</span>
          </div>
        </div>
      </div>

      <div class="chart-section">
        <mat-card class="card">
          <mat-card-header>
            <mat-card-title>Estado de Misiones</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <canvas #chartCanvas></canvas>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="missions-grid">
        <mat-card *ngFor="let mission of missions" class="card mission-card"
                  [ngClass]="'status-' + mission.status.toLowerCase()">
          <mat-card-header>
            <mat-card-title>
              {{ mission.name }}
              <mat-chip [class]="'chip-' + mission.status.toLowerCase()">
                {{ mission.status }}
              </mat-chip>
            </mat-card-title>
            <mat-card-subtitle>{{ mission.destination }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p class="mission-desc">{{ mission.description }}</p>
            <div class="progress-section">
              <div class="progress-header">
                <span>Progreso</span>
                <span class="progress-value">{{ mission.progress | number:'1.0-0' }}%</span>
              </div>
              <mat-progress-bar [value]="mission.progress"
                [color]="mission.status === 'Fallida' ? 'warn' : 'primary'"
                mode="determinate">
              </mat-progress-bar>
            </div>
            <div class="crew-section">
              <span class="crew-label">Tripulación:</span>
              <mat-chip-set>
                <mat-chip *ngFor="let member of mission.crew" class="crew-chip">{{ member }}</mat-chip>
              </mat-chip-set>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="alerts-section" *ngIf="recentAlerts.length > 0">
        <h2 class="section-title">Alertas Recientes</h2>
        <div class="alert-item" *ngFor="let alert of recentAlerts"
             [ngClass]="'alert-' + alert.severity">
          <span class="alert-msg">{{ alert.message }}</span>
          <span class="alert-time">{{ alert.timestamp | date:'HH:mm:ss' }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 600; color: #333; margin-bottom: 20px; }

    .stats-row {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px; margin-bottom: 24px;
    }
    .stat-card {
      background: #fff; border: 1px solid #e0e0e0;
      border-radius: 12px; padding: 20px;
    }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 28px; font-weight: 700; color: #333; }
    .stat-label { font-size: 12px; color: #999; letter-spacing: 0.5px; text-transform: uppercase; }

    .chart-section { margin-bottom: 24px; }
    .card {
      background: #fff !important; border: 1px solid #e0e0e0 !important;
      border-radius: 12px !important; color: #333 !important;
    }
    .card mat-card-subtitle { color: #888 !important; }
    .chart-section canvas { max-height: 260px; }

    .missions-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 16px; margin-bottom: 24px;
    }
    .status-activa { border-left: 4px solid #4caf50 !important; }
    .status-completada { border-left: 4px solid #1976d2 !important; }
    .status-fallida { border-left: 4px solid #d32f2f !important; }

    .chip-activa { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .chip-completada { background: #e3f2fd !important; color: #1565c0 !important; }
    .chip-fallida { background: #ffebee !important; color: #c62828 !important; }

    .mission-desc { font-size: 13px; color: #777; margin: 12px 0; line-height: 1.5; }
    .progress-section { margin: 16px 0; }
    .progress-header { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; color: #555; }
    .progress-value { color: #1976d2; font-weight: 600; }

    .crew-section { margin-top: 12px; }
    .crew-label { font-size: 13px; color: #888; }
    .crew-chip { background: #f5f5f5 !important; color: #555 !important; font-size: 11px !important; }

    .section-title { font-size: 18px; color: #333; margin-bottom: 12px; }
    .alert-item {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 16px; margin-bottom: 6px;
      border-radius: 8px; font-size: 14px;
    }
    .alert-info { background: #e3f2fd; border-left: 3px solid #1976d2; }
    .alert-warning { background: #fff3e0; border-left: 3px solid #ef6c00; }
    .alert-critical { background: #ffebee; border-left: 3px solid #d32f2f; }
    .alert-msg { flex: 1; color: #333; }
    .alert-time { font-size: 11px; color: #999; font-family: monospace; }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  missions: Mission[] = [];
  recentAlerts: SpaceAlert[] = [];
  stats: { value: number | string; label: string }[] = [];
  private subs: Subscription[] = [];
  private chart?: Chart;

  constructor(
    private missionService: MissionService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.subs.push(
      this.missionService.getMissions().subscribe(m => {
        this.missions = m;
        this.updateStats();
        this.updateChart();
      }),
      this.missionService.liveProgress$.subscribe(),
      this.alertService.alerts$.pipe(
        map(alerts => alerts.filter(a => !a.dismissed).slice(0, 5))
      ).subscribe(a => this.recentAlerts = a),
      this.alertService.autoAlerts$.subscribe()
    );
  }

  ngAfterViewInit(): void { this.createChart(); }

  private updateStats(): void {
    const active = this.missions.filter(m => m.status === 'Activa').length;
    const completed = this.missions.filter(m => m.status === 'Completada').length;
    const failed = this.missions.filter(m => m.status === 'Fallida').length;
    this.stats = [
      { value: this.missions.length, label: 'Total Misiones' },
      { value: active, label: 'Activas' },
      { value: completed, label: 'Completadas' },
      { value: failed, label: 'Fallidas' },
    ];
  }

  private createChart(): void {
    if (!this.chartCanvas) return;
    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;
    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Activas', 'Completadas', 'Fallidas'],
        datasets: [{
          data: [
            this.missions.filter(m => m.status === 'Activa').length,
            this.missions.filter(m => m.status === 'Completada').length,
            this.missions.filter(m => m.status === 'Fallida').length,
          ],
          backgroundColor: ['#4caf50', '#1976d2', '#d32f2f'],
          borderColor: '#fff',
          borderWidth: 2,
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: '#555', font: { size: 13 } } }
        }
      }
    });
  }

  private updateChart(): void {
    if (!this.chart) return;
    this.chart.data.datasets[0].data = [
      this.missions.filter(m => m.status === 'Activa').length,
      this.missions.filter(m => m.status === 'Completada').length,
      this.missions.filter(m => m.status === 'Fallida').length,
    ];
    this.chart.update();
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    this.chart?.destroy();
  }
}
