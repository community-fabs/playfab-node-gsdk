import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import type { GameServerConnectionInfo } from "./common";

export interface GSDKConfig {
  heartbeatEndpoint: string;
  sessionHostId: string;
  vmId?: string;
  logFolder?: string;
  sharedContentFolder?: string;
  certificateFolder?: string;
  gameCertificates?: Record<string, string>;
  buildMetadata?: Record<string, string>;
  gamePorts?: Record<string, string>;
  publicIpV4Address?: string;
  fullyQualifiedDomainName?: string;
  gameServerConnectionInfo?: GameServerConnectionInfo;
}

export async function loadConfig(): Promise<Map<string, string>> {
  const fileName = process.env.GSDK_CONFIG_FILE;

  if (!fileName || !existsSync(fileName)) {
    throw new Error(`GSDK_CONFIG_FILE not set or file not found: ${fileName}`);
  }

  let localConfig: GSDKConfig;
  try {
    const data = await readFile(fileName, 'utf8');
    localConfig = JSON.parse(data);
  } catch (error) {
    throw new Error(`Failed to load GSDK configuration from ${fileName}: ${error}`);
  }

  const finalConfig = new Map<string, string>();

  if (localConfig.gameCertificates) {
    for (const [key, value] of Object.entries(localConfig.gameCertificates)) {
      finalConfig.set(key, value);
    }
  }

  if (localConfig.buildMetadata) {
    for (const [key, value] of Object.entries(localConfig.buildMetadata)) {
      finalConfig.set(key, value);
    }
  }

  if (localConfig.gamePorts) {
    for (const [key, value] of Object.entries(localConfig.gamePorts)) {
      finalConfig.set(key, value);
    }
  }

  if (localConfig.heartbeatEndpoint) finalConfig.set('heartbeatEndpoint', localConfig.heartbeatEndpoint);
  if (localConfig.sessionHostId) finalConfig.set('serverId', localConfig.sessionHostId);
  if (localConfig.vmId) finalConfig.set('vmId', localConfig.vmId);
  if (localConfig.logFolder) finalConfig.set('logFolder', localConfig.logFolder);
  if (localConfig.sharedContentFolder) finalConfig.set('sharedContentFolder', localConfig.sharedContentFolder);
  if (localConfig.certificateFolder) finalConfig.set('certificateFolder', localConfig.certificateFolder);

  const titleId = process.env.PF_TITLE_ID;
  const buildId = process.env.PF_BUILD_ID;
  const region = process.env.PF_REGION;

  if (titleId) finalConfig.set('titleId', titleId);
  if (buildId) finalConfig.set('buildId', buildId);
  if (region) finalConfig.set('region', region);

  if (localConfig.publicIpV4Address) finalConfig.set('publicIpV4Address', localConfig.publicIpV4Address);
  if (localConfig.fullyQualifiedDomainName) finalConfig.set('fullyQualifiedDomainName', localConfig.fullyQualifiedDomainName);

  return finalConfig;
}

export async function loadConnectionInfo(fileName: string): Promise<GameServerConnectionInfo | undefined> {
  if (!fileName || !existsSync(fileName)) {
    return undefined;
  }
  try {
    const data = await readFile(fileName, 'utf8');
    const localConfig: GSDKConfig = JSON.parse(data);
    return localConfig.gameServerConnectionInfo;
  } catch (error) {
    return undefined;
  }
}
