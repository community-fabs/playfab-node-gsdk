export interface MaintenanceEvent {
  eventId?: string;
  eventType?: string;
  resourceType?: string;
  resources?: string[];
  eventStatus?: string;
  notBefore?: Date;
  description?: string;
  eventSource?: string;
  durationInSeconds?: number;
}

export interface MaintenanceSchedule {
  documentIncarnation?: string;
  events?: MaintenanceEvent[];
}
