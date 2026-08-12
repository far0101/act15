import { Injectable } from '@angular/core';
import { Subject, Observable, scan, startWith } from 'rxjs';
import { ChatMessage } from '../models';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private messageSubject = new Subject<ChatMessage>();

  private autoResponses = [
    'Houston, recibido. Procedemos con la maniobra.',
    'Telemetría estable. Todos los sistemas nominales.',
    'Ajustando trayectoria orbital. ETA actualizado.',
    'Niveles de oxígeno normales. Tripulación en buen estado.',
    'Confirmamos visual del objetivo. Iniciando aproximación.',
    'Recibido, Centro de Control. Cambio y fuera.',
    'Detectamos variación en la presión del módulo 3. Monitoreando.',
    'Paneles solares desplegados al 100%. Energía óptima.',
  ];

  messages$: Observable<ChatMessage[]> = this.messageSubject.pipe(
    scan((acc: ChatMessage[], msg: ChatMessage) => [...acc, msg], []),
    startWith([])
  );

  sendMessage(content: string): void {
    const msg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'Centro de Control',
      content,
      timestamp: new Date(),
      type: 'sent'
    };
    this.messageSubject.next(msg);

    // Respuesta automática simulada
    setTimeout(() => {
      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'Tripulación',
        content: this.autoResponses[Math.floor(Math.random() * this.autoResponses.length)],
        timestamp: new Date(),
        type: 'received'
      };
      this.messageSubject.next(response);
    }, 1500 + Math.random() * 2000);
  }
}
