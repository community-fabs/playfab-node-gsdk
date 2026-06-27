import { readFileSync } from 'node:fs';

export interface GSDKConfig {
  heartbeatEndpoint: string;
  sessionHostId: string;
  vmId: string;
  logFolder: string;
  sharedContentFolder: string;
  certificateFolder: string;
  gamePorts: Record<string, number>;
  gameServerConnectionInfo: {
    publicIpV4Address: string;
    gamePortsConfiguration: Record<string, number>;
  };
  initialPlayers: string[];
  metadata: Record<string, string>;
}

/**
 * Loads the GSDK configuration from the specified file path.
 */
export async function loadConfig(): Promise<GSDKConfig> {
  const configPath = process.env.GSDK_CONFIG_FILE;
  if (!configPath) {
    throw new Error('GSDK_CONFIG_FILE environment variable is not set');
  }

  try {
    const data = readFileSync(configPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    throw new Error(`Failed to load GSDK configuration from ${configPath}: ${error}`);
  }
}