import type { MaintenanceSchedule } from "./maintenance";
import type { ConnectedPlayer, GameServerConnectionInfo, GSDKState, GameOperation } from "./common";
import { loadConfig, loadConnectionInfo } from "./config";
import { sendSdkInfo } from "./metrics";
import { submitHeartbeat, type HeartbeatResponse } from "./heartbeat";

export interface GSDKEvents {
  shutdown: [];
  ready: [];
  maintenanceScheduled: [{
    scheduledAt: Date;
  }];
  maintenanceV2Scheduled: [MaintenanceSchedule];
}

type EventName = keyof GSDKEvents;
type Listener<K extends EventName> = (...args: GSDKEvents[K]) => void | Promise<void>;

class InternalSDK {
  private _state: GSDKState = 'Initializing';
  private _heartbeatInterval: NodeJS.Timeout | null = null;
  private _listeners = new Map<EventName, Function[]>();
  private _healthy: boolean = true;
  private _configMap = new Map<string, string>();
  private _connectedPlayers: ConnectedPlayer[] = [];
  private _initialPlayers: string[] = [];
  private _baseUrl: string = '';
  private _cachedScheduleMaintDate: Date | null = null;
  private _connectionInfo?: GameServerConnectionInfo;

  public get state(): GSDKState {
    return this._state;
  }

  public get configMap(): Map<string, string> {
    return this._configMap;
  }

  public get initialPlayers(): string[] {
    return this._initialPlayers;
  }

  public set connectedPlayers(players: ConnectedPlayer[]) {
    this._connectedPlayers = players;
  }

  public set healthy(isHealthy: boolean) {
    this._healthy = isHealthy;
  }

  public get connectionInfo(): GameServerConnectionInfo | undefined {
    return this._connectionInfo;
  }

  public async start() {
    if (this._heartbeatInterval !== null) {
      return;
    }

    this._state = 'Initializing';
    this._configMap = await loadConfig();

    const configFileName = process.env.GSDK_CONFIG_FILE;
    if (configFileName) {
      this._connectionInfo = await loadConnectionInfo(configFileName);
    }

    const heartbeatEndpoint = this._configMap.get('heartbeatEndpoint');
    const serverId = this._configMap.get('serverId');

    if (!heartbeatEndpoint || !serverId) {
      throw new Error("Missing heartbeatEndpoint or serverId in configuration.");
    }

    this._baseUrl = `http://${heartbeatEndpoint}/v1/sessionHosts/${serverId}`;

    await sendSdkInfo(heartbeatEndpoint, serverId).catch(console.error);

    this.beginHeartbeatLoop();
  }

  private beginHeartbeatLoop() {
    this._heartbeatInterval = setInterval(() => {
      this.sendHeartbeat().catch(console.error);
    }, 1000);
  }

  private async sendHeartbeat() {
    const payload = {
      currentGameState: this._state,
      currentGameHealth: this._healthy ? 'Healthy' : 'Unhealthy',
      currentPlayers: this._connectedPlayers
    };

    try {
      const response = await submitHeartbeat(this._baseUrl, payload);
      await this.updateStateFromHeartbeat(response);
    } catch (error) {
      console.error("Error sending heartbeat:", error);
    }
  }

  private async updateStateFromHeartbeat(response: HeartbeatResponse) {
    if (response.sessionConfig) {
      if (response.sessionConfig.sessionCookie) this._configMap.set('sessionCookie', response.sessionConfig.sessionCookie);
      if (response.sessionConfig.sessionId) this._configMap.set('sessionId', response.sessionConfig.sessionId);

      if (response.sessionConfig.initialPlayers && response.sessionConfig.initialPlayers.length > 0) {
        this._initialPlayers = response.sessionConfig.initialPlayers;
      }

      if (response.sessionConfig.metadata) {
        for (const [key, value] of Object.entries(response.sessionConfig.metadata)) {
          this._configMap.set(key, value);
        }
      }
    }

    if (response.nextScheduledMaintenanceUtc) {
      const scheduledMaintDate = new Date(response.nextScheduledMaintenanceUtc);
      if (!isNaN(scheduledMaintDate.getTime())) {
        if (!this._cachedScheduleMaintDate || scheduledMaintDate.getTime() !== this._cachedScheduleMaintDate.getTime()) {
          await this.emit('maintenanceScheduled', { scheduledAt: scheduledMaintDate });
          this._cachedScheduleMaintDate = scheduledMaintDate;
        }
      }
    }

    if (response.maintenanceSchedule) {
      await this.emit('maintenanceV2Scheduled', response.maintenanceSchedule);
    }

    switch (response.operation) {
      case 'Continue':
        break;
      case 'Active':
        if (this._state !== 'Active') {
          this._state = 'Active';
          await this.emit('ready');
        }
        break;
      case 'Terminate':
        if (this._state !== 'Terminating') {
          this._state = 'Terminating';
          await this.emit('shutdown');
        }
        break;
      default:
        break;
    }
  }

  public async readyForPlayers(): Promise<void> {
    await this.start();

    if (this._state !== 'Active') {
      this._state = 'StandingBy';

      // Pause execution until we either get a 'ready' or 'shutdown' event
      await new Promise<void>((resolve) => {
        const handler = () => {
          resolve();
          this.off('ready', handler);
          this.off('shutdown', handler);
        };
        this.on('ready', handler);
        this.on('shutdown', handler);
      });
    }
  }

  public on<K extends EventName>(event: K, listener: Listener<K>): this {
    const list = (this._listeners.get(event) as Listener<K>[] | undefined) ?? [];
    list.push(listener);
    this._listeners.set(event, list);
    return this;
  }

  public off<K extends EventName>(event: K, listener: Listener<K>): this {
    const list = (this._listeners.get(event) as Listener<K>[] | undefined) ?? [];
    if (!list) return this;
    this._listeners.set(event, list.filter(l => l !== listener) as Listener<K>[]);
    return this;
  }

  public once<K extends EventName>(event: K, listener: Listener<K>): this {
    const wrapped: Listener<K> = async (...args) => {
      this.off(event, wrapped);
      await listener(...args);
    };
    return this.on(event, wrapped);
  }

  private async emit<K extends EventName>(event: K, ...args: GSDKEvents[K]) {
    const listeners = (this._listeners.get(event) as Listener<K>[] | undefined) ?? [];
    for (const listener of listeners) {
      await listener(...args);
    }
  }
}

export const sdkInstance = new InternalSDK();
