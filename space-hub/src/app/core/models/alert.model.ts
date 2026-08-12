export interface SpaceAlert {
  id: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: Date;
  dismissed: boolean;
}
