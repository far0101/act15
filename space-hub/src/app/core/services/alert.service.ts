import { Injectable } from '@angular/core';
import { Subject, Observable, BehaviorSubject, interval, map } from 'rxjs';
import { SpaceAlert } from '../models';

@Injectable({ providedIn: 'root' })
export class AlertService {
  private alertSubject = new Subject<SpaceAlert>();
  private alertsStore = new BehaviorSubject<SpaceAlert[]>([]);

  alerts$ = this.alertsStore.asObservable();
  newAlert$ = this.alertSubject.asObservable();

  private alertMessages: { message: string; severity: 'info' | 'warning' | 'critical' }[] = [
    { message: 'Radiación solar elevada detectada en sector 7', severity: 'warning' },
    { message: 'Actualización de firmware completada en módulo de comunicaciones', severity: 'info' },
    { message: 'Desviación en trayectoria orbital de Artemis IV - 0.003°', severity: 'warning' },
    { message: 'Temperatura del reactor dentro de parámetros normales', severity: 'info' },
    { message: 'Fallo en sensor de presión del módulo 2', severity: 'critical' },
    { message: 'Enlace con satélite relay restablecido', severity: 'info' },
    { message: 'Micro-meteorito detectado en zona de aproximación', severity: 'critical' },
    { message: 'Reservas de combustible al 65% - Mars Pioneer', severity: 'warning' },
  ];

  // Genera alertas aleatorias cada 8-15 segundos
  autoAlerts$ = interval(8000 + Math.random() * 7000).pipe(
    map(() => {
      const tmpl = this.alertMessages[Math.floor(Math.random() * this.alertMessages.length)];
      const alert: SpaceAlert = {
        id: Date.now().toString(),
        message: tmpl.message,
        severity: tmpl.severity,
        timestamp: new Date(),
        dismissed: false
      };
      this.pushAlert(alert);
      return alert;
    })
  );

  pushAlert(alert: SpaceAlert): void {
    const current = this.alertsStore.value;
    this.alertsStore.next([alert, ...current].slice(0, 50));
    this.alertSubject.next(alert);
  }

  dismissAlert(id: string): void {
    const current = this.alertsStore.value.map(a =>
      a.id === id ? { ...a, dismissed: true } : a
    );
    this.alertsStore.next(current);
  }
}
