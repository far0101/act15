import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { AstronautService } from '../../core/services';
import { Astronaut } from '../../core/models';

@Component({
  selector: 'app-astronauts',
  template: `
    <div class="astro-container">
      <h1 class="page-title">Astronautas</h1>

      <div class="astronauts-grid">
        <mat-card *ngFor="let astro of astronauts" class="card astro-card">
          <div class="avatar">{{ astro.avatar }}</div>
          <div class="astro-info">
            <h3 class="astro-name">{{ astro.name }}</h3>
            <span class="astro-role">{{ astro.role }}</span>
            <mat-chip [class]="'chip-' + astro.status.replace(' ', '-').toLowerCase()">
              {{ astro.status }}
            </mat-chip>
          </div>
          <div class="health-section">
            <span class="health-label">Salud</span>
            <div class="health-bar-container">
              <div class="health-bar"
                   [style.width.%]="astro.health"
                   [style.background]="getHealthColor(astro.health)">
              </div>
            </div>
            <span class="health-value" [style.color]="getHealthColor(astro.health)">
              {{ astro.health | number:'1.0-0' }}%
            </span>
          </div>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .astro-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 600; color: #333; margin-bottom: 20px; }
    .astronauts-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }
    .card {
      background: #fff !important; border: 1px solid #e0e0e0 !important;
      border-radius: 12px !important; color: #333 !important;
    }
    .astro-card {
      display: flex !important; flex-direction: column; align-items: center;
      padding: 24px !important; text-align: center;
    }
    .avatar {
      width: 56px; height: 56px; border-radius: 50%;
      background: #e0e0e0; color: #555;
      display: flex; align-items: center; justify-content: center;
      font-size: 18px; font-weight: 600; margin-bottom: 12px;
    }
    .astro-info { margin-bottom: 16px; }
    .astro-name { font-size: 16px; font-weight: 600; margin: 0 0 4px; color: #333; }
    .astro-role { font-size: 13px; color: #888; display: block; margin-bottom: 8px; }
    .chip-en-misión { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .chip-en-base { background: #e3f2fd !important; color: #1565c0 !important; }
    .chip-en-tránsito { background: #fff3e0 !important; color: #e65100 !important; }

    .health-section { width: 100%; }
    .health-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #999; }
    .health-bar-container {
      width: 100%; height: 6px; background: #eee;
      border-radius: 3px; margin: 8px 0; overflow: hidden;
    }
    .health-bar {
      height: 100%; border-radius: 3px;
      transition: width 0.8s ease, background 0.5s ease;
    }
    .health-value { font-size: 20px; font-weight: 700; }
  `]
})
export class AstronautsComponent implements OnInit, OnDestroy {
  astronauts: Astronaut[] = [];
  private subs: Subscription[] = [];

  constructor(private astronautService: AstronautService) {}

  ngOnInit(): void {
    this.subs.push(
      this.astronautService.getAstronauts().subscribe(a => this.astronauts = a),
      this.astronautService.liveHealth$.subscribe()
    );
  }

  getHealthColor(health: number): string {
    if (health >= 90) return '#4caf50';
    if (health >= 70) return '#ffa000';
    return '#d32f2f';
  }

  ngOnDestroy(): void { this.subs.forEach(s => s.unsubscribe()); }
}
