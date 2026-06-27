import type { MaintenanceSchedule } from "./maintenance";
import { DEFAULT_REQUEST_HEADERS, type GSDKState } from "./common";
import { GSDKConfig } from "./config";

interface ConnectedPlayer {
  PlayerId: string;
}

interface HeartbeatRequest {
  CurrentGameState: GSDKState;
  CurrentGameHealth: 'Healthy' | 'Unhealthy';
  CurrentPlayers: ConnectedPlayer[];
}

interface SessionConfig {
  sessionId: string;
  sessionCookie: string;
  initialPlayers: string[];
  metadata: Map<string, string>;
}

interface HeartbeatResponse {
  sessionConfig: SessionConfig;
  nextScheduledMaintenanceUtc: string;
  maintenanceSchedule: MaintenanceSchedule;
  operation: 'Invalid' | 'Continue' | 'Active' | 'Terminate';
}

export async function submitHeartbeat(sdkConfig: GSDKConfig, requestBody: HeartbeatRequest) {
  const heartbeatUrl = `http://${sdkConfig.heartbeatEndpoint}/v1/sessionHosts/${sdkConfig.sessionHostId}`;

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

export function getNextState (response: HeartbeatResponse, currentState: GSDKState): GSDKState {
  if (response.operation === 'Active') {
    return 'Active';
  } else if (response.operation === 'Terminate') {
    return 'Terminating';
  }

  return currentState;
}