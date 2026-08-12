import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { MissionsComponent } from './missions.component';

const routes: Routes = [{ path: '', component: MissionsComponent }];

@NgModule({
  declarations: [MissionsComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class MissionsModule { }
