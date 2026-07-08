import { sdkInstance, type GSDKEvents } from './internal';
import type { ConnectedPlayer, GameServerConnectionInfo } from './common';

export const PlayFabMultiplayerSDK = {
  /**
   * Initializes the SDK, kicks off communication threads, heartbeats, etc.
   */
  start(): Promise<void> {
    return sdkInstance.start();
  },

  /**
   * Called when the game server is ready to accept clients.
   * If start() hasn't been called by this point, it will be called implicitly.
   * Resolves when the server becomes Active or Terminates.
   */
  requestAllocation(): Promise<void> {
    return sdkInstance.readyForPlayers();
  },

  /**
   * Tells the PlayFab service information on who is connected.
   */
  updateConnectedPlayers(players: ConnectedPlayer[]): void {
    sdkInstance.connectedPlayers = players;
  },

  /**
   * Gets information (ipAddress and ports) for connecting to the game server.
   */
  getConnectionInfo(): GameServerConnectionInfo | undefined {
    return sdkInstance.connectionInfo;
  },

  /**
   * Returns all configuration settings from the runtime.
   */
  getConfig(): Map<string, string> {
    return new Map(sdkInstance.configMap);
  },

  /**
   * After allocation, returns a list of the initial players that have access to this game server.
   */
  getInitialPlayers(): string[] {
    return [...sdkInstance.initialPlayers];
  },

  /**
   * Set the game server health status.
   */
  setHealthy(isHealthy: boolean): void {
    sdkInstance.healthy = isHealthy;
  },

  /**
   * Registers an event listener.
   * Supported events: 'ready', 'shutdown', 'maintenanceScheduled', 'maintenanceV2Scheduled'
   */
  on<K extends keyof GSDKEvents>(event: K, listener: (...args: GSDKEvents[K]) => void | Promise<void>): void {
    sdkInstance.on(event, listener);
  },

  /**
   * Unregisters an event listener.
   */
  off<K extends keyof GSDKEvents>(event: K, listener: (...args: GSDKEvents[K]) => void | Promise<void>): void {
    sdkInstance.off(event, listener);
  },

  /**
   * Registers a one-time event listener.
   */
  once<K extends keyof GSDKEvents>(event: K, listener: (...args: GSDKEvents[K]) => void | Promise<void>): void {
    sdkInstance.once(event, listener);
  }
};

export * from './common';
export * from './maintenance';
export * from './heartbeat';
