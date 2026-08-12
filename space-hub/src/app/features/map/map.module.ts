import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { MapComponent } from './map.component';

const routes: Routes = [{ path: '', component: MapComponent }];

@NgModule({
  declarations: [MapComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class MapModule { }
