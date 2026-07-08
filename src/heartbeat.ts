import type { MaintenanceSchedule } from "./maintenance";
import {
  DEFAULT_REQUEST_HEADERS,
  type ConnectedPlayer,
  type GameOperation,
  type GSDKState
} from "./common";

export interface SessionConfig {
  sessionId?: string;
  sessionCookie?: string;
  initialPlayers?: string[];
  metadata?: Record<string, string>;
}

export interface HeartbeatRequest {
  currentGameState: GSDKState;
  currentGameHealth: string;
  currentPlayers: ConnectedPlayer[];
}

export interface HeartbeatResponse {
  sessionConfig?: SessionConfig;
  nextScheduledMaintenanceUtc?: string;
  maintenanceSchedule?: MaintenanceSchedule;
  operation?: GameOperation;
}

export async function submitHeartbeat(baseUrl: string, requestBody: HeartbeatRequest): Promise<HeartbeatResponse> {
  const heartbeatUrl = `${baseUrl}/heartbeat`;

  const response = await fetch(heartbeatUrl, {
    method: 'PATCH',
    headers: DEFAULT_REQUEST_HEADERS,
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    throw new Error(`Heartbeat failed: ${response.status}`);
  }

  return await response.json() as HeartbeatResponse;
}
