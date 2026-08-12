import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-map',
  template: `
    <div class="map-container">
      <h1 class="page-title">Mapa Orbital</h1>
      <mat-card class="card">
        <mat-card-content>
          <canvas #orbitCanvas class="orbit-canvas"></canvas>
          <div class="legend">
            <div class="legend-item"><span class="dot" style="background:#4caf50"></span> Artemis IV</div>
            <div class="legend-item"><span class="dot" style="background:#ff7043"></span> Mars Pioneer</div>
            <div class="legend-item"><span class="dot" style="background:#ffa000"></span> Solar Sentinel</div>
          </div>
        </mat-card-content>
      </mat-card>
      <div class="info-cards">
        <mat-card class="card info-card" *ngFor="let info of orbitInfo">
          <div class="info-data">
            <span class="info-value">{{ info.value }}</span>
            <span class="info-label">{{ info.label }}</span>
          </div>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .map-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 600; color: #333; margin-bottom: 20px; }
    .card {
      background: #fff !important; border: 1px solid #e0e0e0 !important;
      border-radius: 12px !important; color: #333 !important;
    }
    .orbit-canvas { width: 100%; height: 500px; border-radius: 8px; display: block; }
    .legend {
      display: flex; gap: 24px; justify-content: center;
      margin-top: 16px; flex-wrap: wrap;
    }
    .legend-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #666; }
    .dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
    .info-cards {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px; margin-top: 20px;
    }
    .info-card { padding: 20px !important; }
    .info-data { display: flex; flex-direction: column; }
    .info-value { font-size: 18px; font-weight: 600; color: #333; }
    .info-label { font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 0.5px; }
  `]
})
export class MapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('orbitCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private animId = 0;
  private angle = 0;

  orbitInfo = [
    { value: '408 km', label: 'Altitud ISS' },
    { value: '-157°C', label: 'Temp. Sombra' },
    { value: '27,600 km/h', label: 'Velocidad Orbital' },
    { value: '92 min', label: 'Período Orbital' },
  ];

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = canvas.offsetWidth;
    canvas.height = 500;
    this.animate(canvas);
  }

  private animate(canvas: HTMLCanvasElement): void {
    const ctx = canvas.getContext('2d')!;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const draw = () => {
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars
      for (let i = 0; i < 100; i++) {
        const x = (Math.sin(i * 127.1 + i) * 0.5 + 0.5) * canvas.width;
        const y = (Math.cos(i * 311.7 + i) * 0.5 + 0.5) * canvas.height;
        ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + Math.sin(this.angle * 0.5 + i) * 0.15})`;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Earth
      const earthR = 60;
      const earthGrad = ctx.createRadialGradient(cx - 15, cy - 15, 5, cx, cy, earthR);
      earthGrad.addColorStop(0, '#64b5f6');
      earthGrad.addColorStop(0.5, '#1976d2');
      earthGrad.addColorStop(1, '#0d47a1');
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
      ctx.fillStyle = earthGrad;
      ctx.fill();

      const sats = [
        { rx: 120, ry: 50, speed: 1, color: '#4caf50', name: 'Artemis IV' },
        { rx: 180, ry: 80, speed: 0.6, color: '#ff7043', name: 'Mars Pioneer' },
        { rx: 220, ry: 100, speed: 0.4, color: '#ffa000', name: 'Solar Sentinel' },
      ];

      sats.forEach(sat => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, sat.rx, sat.ry, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        const a = this.angle * sat.speed;
        const sx = cx + sat.rx * Math.cos(a) * Math.cos(0.3) - sat.ry * Math.sin(a) * Math.sin(0.3);
        const sy = cy + sat.rx * Math.cos(a) * Math.sin(0.3) + sat.ry * Math.sin(a) * Math.cos(0.3);

        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fillStyle = sat.color;
        ctx.fill();

        ctx.fillStyle = '#ccc';
        ctx.font = '11px Inter, sans-serif';
        ctx.fillText(sat.name, sx + 12, sy + 4);
      });

      this.angle += 0.008;
      this.animId = requestAnimationFrame(draw);
    };
    draw();
  }

  ngOnDestroy(): void { cancelAnimationFrame(this.animId); }
}
