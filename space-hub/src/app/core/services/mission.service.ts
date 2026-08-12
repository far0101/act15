import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval, map } from 'rxjs';
import { Mission } from '../models';

@Injectable({ providedIn: 'root' })
export class MissionService {
  private missions: Mission[] = [
    { id: '1', name: 'Artemis IV', status: 'Activa', progress: 72, description: 'Exploración lunar avanzada con establecimiento de base permanente', launchDate: new Date('2026-03-15'), crew: ['Ana Torres', 'Carlos Ruiz'], destination: 'Luna' },
    { id: '2', name: 'Mars Pioneer', status: 'Activa', progress: 35, description: 'Primera misión tripulada a Marte', launchDate: new Date('2026-01-10'), crew: ['Elena Vega', 'Miguel Ángel'], destination: 'Marte' },
    { id: '3', name: 'Voyager Rebirth', status: 'Completada', progress: 100, description: 'Reparación del satélite Voyager 3', launchDate: new Date('2025-06-20'), crew: ['Pedro Sánchez'], destination: 'Espacio profundo' },
    { id: '4', name: 'Solar Sentinel', status: 'Activa', progress: 58, description: 'Monitoreo de actividad solar', launchDate: new Date('2026-05-01'), crew: ['Lucía Hernández', 'Roberto Kim'], destination: 'Órbita solar' },
    { id: '5', name: 'Titan Explorer', status: 'Fallida', progress: 15, description: 'Exploración de la luna Titán de Saturno', launchDate: new Date('2025-11-05'), crew: ['Jorge Méndez'], destination: 'Titán' },
    { id: '6', name: 'ISS Resupply XII', status: 'Completada', progress: 100, description: 'Reabastecimiento de la Estación Espacial Internacional', launchDate: new Date('2026-02-28'), crew: ['Sofía Díaz', 'Andrés Mora'], destination: 'ISS' },
  ];

  private missionsSubject = new BehaviorSubject<Mission[]>(this.missions);
  missions$ = this.missionsSubject.asObservable();

  // Simula progreso en tiempo real para misiones activas
  liveProgress$ = interval(3000).pipe(
    map(() => {
      this.missions = this.missions.map(m => {
        if (m.status === 'Activa' && m.progress < 100) {
          return { ...m, progress: Math.min(100, m.progress + Math.random() * 2) };
        }
        return m;
      });
      this.missionsSubject.next([...this.missions]);
      return this.missions;
    })
  );

  getMissions(): Observable<Mission[]> {
    return this.missions$;
  }

  getMissionById(id: string): Mission | undefined {
    return this.missions.find(m => m.id === id);
  }

  addMission(mission: Omit<Mission, 'id'>): void {
    const newMission: Mission = { ...mission, id: Date.now().toString() };
    this.missions = [...this.missions, newMission];
    this.missionsSubject.next(this.missions);
  }

  updateMission(updated: Mission): void {
    this.missions = this.missions.map(m => m.id === updated.id ? updated : m);
    this.missionsSubject.next([...this.missions]);
  }

  deleteMission(id: string): void {
    this.missions = this.missions.filter(m => m.id !== id);
    this.missionsSubject.next([...this.missions]);
  }
}
