export interface Mission {
  id: string;
  name: string;
  status: 'Activa' | 'Completada' | 'Fallida';
  progress: number;
  description: string;
  launchDate: Date;
  crew: string[];
  destination: string;
}
