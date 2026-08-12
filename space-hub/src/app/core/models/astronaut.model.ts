export interface Astronaut {
  id: string;
  name: string;
  role: string;
  health: number;
  status: 'En misión' | 'En base' | 'En tránsito';
  avatar: string;
  missionId?: string;
}
