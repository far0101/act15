import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Subject, Subscription, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { MissionService } from '../../core/services';
import { Mission } from '../../core/models';

@Component({
  selector: 'app-history',
  template: `
    <div class="history-container">
      <h1 class="page-title">Historial de Misiones</h1>

      <mat-card class="card">
        <div class="filters-row">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Buscar misión</mat-label>
            <input matInput (keyup)="onSearch($event)" placeholder="Nombre, destino...">
          </mat-form-field>
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Estado</mat-label>
            <mat-select (selectionChange)="onFilterStatus($event.value)">
              <mat-option value="">Todos</mat-option>
              <mat-option value="Activa">Activa</mat-option>
              <mat-option value="Completada">Completada</mat-option>
              <mat-option value="Fallida">Fallida</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="table-wrapper">
          <table mat-table [dataSource]="dataSource" matSort class="missions-table">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Misión</th>
              <td mat-cell *matCellDef="let m">{{ m.name }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Estado</th>
              <td mat-cell *matCellDef="let m">
                <mat-chip [class]="'chip-' + m.status.toLowerCase()">{{ m.status }}</mat-chip>
              </td>
            </ng-container>
            <ng-container matColumnDef="progress">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Progreso</th>
              <td mat-cell *matCellDef="let m">
                <div class="progress-cell">
                  <mat-progress-bar [value]="m.progress" mode="determinate"></mat-progress-bar>
                  <span>{{ m.progress | number:'1.0-0' }}%</span>
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="destination">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Destino</th>
              <td mat-cell *matCellDef="let m">{{ m.destination }}</td>
            </ng-container>
            <ng-container matColumnDef="launchDate">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Lanzamiento</th>
              <td mat-cell *matCellDef="let m">{{ m.launchDate | date:'dd/MM/yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="crew">
              <th mat-header-cell *matHeaderCellDef>Tripulación</th>
              <td mat-cell *matCellDef="let m">{{ m.crew.join(', ') }}</td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10]" showFirstLastButtons></mat-paginator>
      </mat-card>
    </div>
  `,
  styles: [`
    .history-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 600; color: #333; margin-bottom: 20px; }
    .card {
      background: #fff !important; border: 1px solid #e0e0e0 !important;
      border-radius: 12px !important; color: #333 !important;
    }
    .filters-row { display: flex; gap: 16px; padding: 16px 16px 0; flex-wrap: wrap; }
    .search-field { flex: 1; min-width: 250px; }
    .filter-field { width: 180px; }

    .table-wrapper { overflow-x: auto; }
    .missions-table { width: 100%; }
    ::ng-deep .missions-table .mat-mdc-header-cell {
      color: #555 !important; font-weight: 600;
    }

    .chip-activa { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .chip-completada { background: #e3f2fd !important; color: #1565c0 !important; }
    .chip-fallida { background: #ffebee !important; color: #c62828 !important; }

    .progress-cell { display: flex; align-items: center; gap: 8px; }
    .progress-cell mat-progress-bar { width: 100px; }
    .progress-cell span { font-size: 12px; min-width: 40px; }
  `]
})
export class HistoryComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['name', 'status', 'progress', 'destination', 'launchDate', 'crew'];
  dataSource = new MatTableDataSource<Mission>();
  private searchSubject = new Subject<string>();
  private statusFilter = '';
  private sub?: Subscription;

  constructor(private missionService: MissionService) {}

  ngOnInit(): void {
    this.sub = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(term => {
        this.dataSource.filter = term.trim().toLowerCase();
        return this.missionService.getMissions();
      })
    ).subscribe();

    this.missionService.getMissions().subscribe(missions => {
      this.dataSource.data = missions;
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.dataSource.filterPredicate = (data: Mission, filter: string) => {
        const matchesText = !filter ||
          data.name.toLowerCase().includes(filter) ||
          data.destination.toLowerCase().includes(filter) ||
          data.crew.some(c => c.toLowerCase().includes(filter));
        const matchesStatus = !this.statusFilter || data.status === this.statusFilter;
        return matchesText && matchesStatus;
      };
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject.next(value);
  }

  onFilterStatus(status: string): void {
    this.statusFilter = status;
    this.dataSource.filter = this.dataSource.filter || ' ';
    this.dataSource.filter = this.dataSource.filter.trim() || ' ';
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }
}
