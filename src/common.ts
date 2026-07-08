export type GSDKState = 
  | 'Invalid'
  | 'Initializing'
  | 'StandingBy'
  | 'Active'
  | 'Terminating'
  | 'Terminated'
  | 'Quarantined';

export type GameOperation = 
  | 'Invalid'
  | 'Continue'
  | 'Active'
  | 'Terminate';

export interface ConnectedPlayer {
  playerId: string;
}

export interface GamePort {
  name: string;
  serverListeningPort: number;
  clientConnectionPort: number;
}

export interface GameServerConnectionInfo {
  publicIpV4Address?: string;
  gamePortsConfiguration?: GamePort[];
}

export const DEFAULT_REQUEST_HEADERS = {
  'Accept': 'application/json',
  'Content-Type': 'application/json',
  'User-Agent': 'Microsoft PlayFab Game SDK'
};

export const SDK_FLAVOR = 'Node.js';
export const SDK_VERSION = '0.0.1';
