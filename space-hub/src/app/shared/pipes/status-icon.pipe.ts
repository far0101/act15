import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'statusIcon' })
export class StatusIconPipe implements PipeTransform {
  transform(status: string): string {
    switch (status) {
      case 'Activa': return '●';
      case 'Completada': return '✓';
      case 'Fallida': return '✗';
      default: return '○';
    }
  }
}
