import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'healthColor' })
export class HealthColorPipe implements PipeTransform {
  transform(health: number): string {
    if (health >= 90) return '#00e676';
    if (health >= 70) return '#ffab00';
    return '#ff1744';
  }
}
