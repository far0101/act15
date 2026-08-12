import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval, map } from 'rxjs';
import { Astronaut } from '../models';

@Injectable({ providedIn: 'root' })
export class AstronautService {
  private astronauts: Astronaut[] = [
    { id: '1', name: 'Ana Torres', role: 'Comandante', health: 95, status: 'En misión', avatar: 'AT', missionId: '1' },
    { id: '2', name: 'Carlos Ruiz', role: 'Ingeniero de vuelo', health: 88, status: 'En misión', avatar: 'CR', missionId: '1' },
    { id: '3', name: 'Elena Vega', role: 'Científica', health: 92, status: 'En misión', avatar: 'EV', missionId: '2' },
    { id: '4', name: 'Miguel Ángel', role: 'Piloto', health: 97, status: 'En misión', avatar: 'MA', missionId: '2' },
    { id: '5', name: 'Lucía Hernández', role: 'Especialista en EVA', health: 90, status: 'En misión', avatar: 'LH', missionId: '4' },
    { id: '6', name: 'Roberto Kim', role: 'Médico de misión', health: 85, status: 'En misión', avatar: 'RK', missionId: '4' },
    { id: '7', name: 'Pedro Sánchez', role: 'Navegante', health: 100, status: 'En base', avatar: 'PS' },
    { id: '8', name: 'Sofía Díaz', role: 'Ingeniera mecánica', health: 100, status: 'En base', avatar: 'SD' },
  ];

  private astronautsSubject = new BehaviorSubject<Astronaut[]>(this.astronauts);
  astronauts$ = this.astronautsSubject.asObservable();

  // Simula cambios de salud en tiempo real
  liveHealth$ = interval(4000).pipe(
    map(() => {
      this.astronauts = this.astronauts.map(a => {
        if (a.status === 'En misión') {
          const delta = (Math.random() - 0.5) * 6;
          return { ...a, health: Math.max(50, Math.min(100, a.health + delta)) };
        }
        return a;
      });
      this.astronautsSubject.next([...this.astronauts]);
      return this.astronauts;
    })
  );

  getAstronauts(): Observable<Astronaut[]> {
    return this.astronauts$;
  }
}
