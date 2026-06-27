export interface MaintenanceEvent {
  EventId: string;
  EventType: string;
  ResourceType: string;
  Resources: string[];
  EventStatus: string;
  NotBefore: string;
  Description: string;
  EventSource: string;
  DurationInSeconds: number;
}

export interface MaintenanceSchedule {
  DocumentIncarnation: string;
  Events: MaintenanceEvent[];
}