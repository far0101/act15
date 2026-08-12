import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MissionService } from '../../core/services';
import { Mission } from '../../core/models';

@Component({
  selector: 'app-missions',
  template: `
    <div class="missions-container">
      <h1 class="page-title">Gestión de Misiones</h1>

      <div class="layout-grid">
        <mat-card class="card form-card">
          <mat-card-header>
            <mat-card-title>{{ editingId ? 'Editar' : 'Nueva' }} Misión</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mission-form">
              <mat-form-field appearance="outline">
                <mat-label>Nombre de la misión</mat-label>
                <input matInput formControlName="name">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Descripción</mat-label>
                <textarea matInput formControlName="description" rows="3"></textarea>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Destino</mat-label>
                <input matInput formControlName="destination">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Estado</mat-label>
                <mat-select formControlName="status">
                  <mat-option value="Activa">Activa</mat-option>
                  <mat-option value="Completada">Completada</mat-option>
                  <mat-option value="Fallida">Fallida</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Progreso (%)</mat-label>
                <input matInput type="number" formControlName="progress" min="0" max="100">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Tripulación (separar con coma)</mat-label>
                <input matInput formControlName="crewInput">
              </mat-form-field>

              <div class="form-actions">
                <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">
                  {{ editingId ? 'Actualizar' : 'Crear' }} Misión
                </button>
                <button mat-stroked-button type="button" *ngIf="editingId" (click)="cancelEdit()">
                  Cancelar
                </button>
              </div>
            </form>
          </mat-card-content>
        </mat-card>

        <div class="missions-list">
          <mat-card *ngFor="let m of missions" class="card list-card"
                    [ngClass]="'status-' + m.status.toLowerCase()">
            <div class="list-card-body">
              <div class="list-info">
                <h3>{{ m.name }}</h3>
                <p class="list-desc">{{ m.description }}</p>
                <div class="list-meta">
                  <mat-chip [class]="'chip-' + m.status.toLowerCase()">{{ m.status }}</mat-chip>
                  <span class="meta-item">{{ m.destination }}</span>
                  <span class="meta-item">{{ m.progress | number:'1.0-0' }}%</span>
                </div>
              </div>
              <div class="list-actions">
                <button mat-icon-button color="primary" (click)="editMission(m)">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button color="warn" (click)="deleteMission(m.id)">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
            </div>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .missions-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 600; color: #333; margin-bottom: 20px; }
    .card {
      background: #fff !important; border: 1px solid #e0e0e0 !important;
      border-radius: 12px !important; color: #333 !important;
    }
    .layout-grid {
      display: grid; grid-template-columns: 400px 1fr; gap: 24px; align-items: start;
    }
    @media (max-width: 900px) {
      .layout-grid { grid-template-columns: 1fr; }
    }

    .mission-form { display: flex; flex-direction: column; gap: 4px; padding-top: 12px; }
    .form-actions { display: flex; gap: 12px; margin-top: 8px; }

    .missions-list { display: flex; flex-direction: column; gap: 12px; }
    .status-activa { border-left: 4px solid #4caf50 !important; }
    .status-completada { border-left: 4px solid #1976d2 !important; }
    .status-fallida { border-left: 4px solid #d32f2f !important; }

    .list-card-body { display: flex; justify-content: space-between; align-items: center; padding: 8px !important; }
    .list-info { flex: 1; }
    .list-info h3 { margin: 0 0 4px; font-size: 16px; font-weight: 600; color: #333; }
    .list-desc { font-size: 13px; color: #888; margin: 0 0 8px; }
    .list-meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .meta-item { font-size: 12px; color: #888; }
    .list-actions { display: flex; gap: 4px; }

    .chip-activa { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .chip-completada { background: #e3f2fd !important; color: #1565c0 !important; }
    .chip-fallida { background: #ffebee !important; color: #c62828 !important; }
  `]
})
export class MissionsComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  missions: Mission[] = [];
  editingId: string | null = null;
  private sub?: Subscription;

  constructor(
    private fb: FormBuilder,
    private missionService: MissionService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      destination: ['', Validators.required],
      status: ['Activa', Validators.required],
      progress: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      crewInput: ['']
    });

    this.sub = this.missionService.getMissions().subscribe(m => this.missions = m);
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const val = this.form.value;
    const crew = val.crewInput ? val.crewInput.split(',').map((s: string) => s.trim()).filter((s: string) => s) : [];

    if (this.editingId) {
      this.missionService.updateMission({
        id: this.editingId, name: val.name, description: val.description,
        destination: val.destination, status: val.status, progress: val.progress,
        crew, launchDate: new Date()
      });
      this.snackBar.open('Misión actualizada', 'Cerrar', { duration: 3000 });
      this.editingId = null;
    } else {
      this.missionService.addMission({
        name: val.name, description: val.description, destination: val.destination,
        status: val.status, progress: val.progress, crew, launchDate: new Date()
      });
      this.snackBar.open('Misión creada', 'Cerrar', { duration: 3000 });
    }
    this.form.reset({ status: 'Activa', progress: 0 });
  }

  editMission(m: Mission): void {
    this.editingId = m.id;
    this.form.patchValue({
      name: m.name, description: m.description, destination: m.destination,
      status: m.status, progress: m.progress, crewInput: m.crew.join(', ')
    });
  }

  deleteMission(id: string): void {
    this.missionService.deleteMission(id);
    this.snackBar.open('Misión eliminada', 'Cerrar', { duration: 3000 });
    if (this.editingId === id) this.cancelEdit();
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form.reset({ status: 'Activa', progress: 0 });
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }
}
