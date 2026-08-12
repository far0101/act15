import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule) },
  { path: 'map', loadChildren: () => import('./features/map/map.module').then(m => m.MapModule) },
  { path: 'astronauts', loadChildren: () => import('./features/astronauts/astronauts.module').then(m => m.AstronautsModule) },
  { path: 'chat', loadChildren: () => import('./features/chat/chat.module').then(m => m.ChatModule) },
  { path: 'history', loadChildren: () => import('./features/history/history.module').then(m => m.HistoryModule) },
  { path: 'missions', loadChildren: () => import('./features/missions/missions.module').then(m => m.MissionsModule) },
  { path: '**', redirectTo: 'dashboard' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
