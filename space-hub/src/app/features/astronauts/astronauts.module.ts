import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AstronautsComponent } from './astronauts.component';

const routes: Routes = [{ path: '', component: AstronautsComponent }];

@NgModule({
  declarations: [AstronautsComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class AstronautsModule { }
