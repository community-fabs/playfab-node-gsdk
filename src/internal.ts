import type { GSDKState } from "./common";
import type { GSDKConfig } from "./config";
import { getNextState, submitHeartbeat } from "./heartbeat";
import { sendSdkInfo } from "./metrics";

export interface GSDKEvents {
  shutdown: [];
  ready: [];
  maintenanceScheduled: [{
    scheduledAt: Date;
    secondsUntilMaintenance: number;
  }];
}

type EventName = keyof GSDKEvents;

type Listener<K extends EventName> = (...args: GSDKEvents[K]) => void | Promise<void>;

export class InternalSDK {
  private config: GSDKConfig;
  private state: GSDKState = 'Initializing';
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private listeners = new Map<EventName, Function[]>();
  private healthy: boolean = true;

  constructor(config: GSDKConfig) {
    this.config = config;
  }

  public on<K extends EventName>(
    event: K,
    listener: Listener<K>,
  ): this {
    const list =
      (this.listeners.get(event) as Listener<K>[] | undefined) ?? [];

    list.push(listener);
    this.listeners.set(event, list);

    return this;
  }

  public off<K extends EventName>(
    event: K,
    listener: Listener<K>,
  ): this {
    const list =
      (this.listeners.get(event) as Listener<K>[] | undefined) ?? [];
    if (!list) return this;

    this.listeners.set(event, list.filter(l => l !== listener) as Listener<K>[]);
    return this;
  }

  public once<K extends EventName>(
    event: K,
    listener: Listener<K>,
  ): this {
    const wrapped: Listener<K> = async (...args) => {
      this.off(event, wrapped);
      await listener(...args);
    };

    return this.on(event, wrapped);
  }

  protected async emit<K extends EventName>(
    event: K,
    ...args: GSDKEvents[K]
  ) {
    const listeners =
      (this.listeners.get(event) as Listener<K>[] | undefined) ?? [];
    if (!listeners) return;

    for (const listener of listeners) {
        await listener(...args);
    }
  }

  public async start() {
    await sendSdkInfo(this.config);
    this.beginHeartbeatLoop();
  }

  private beginHeartbeatLoop() {
    this.heartbeatInterval = setInterval(() => {
      this.sendHeartbeat().catch(console.error);
    }, 1000); // Send heartbeat every second
  }

  private async sendHeartbeat() {
    const response = await submitHeartbeat(this.config, {
      CurrentGameState: this.state,
      CurrentGameHealth: this.healthy ? 'Healthy' : 'Unhealthy',
      CurrentPlayers: [] // TODO - populate this
    })

    this.setState(getNextState(response, this.state));
  }

  public setState(newState: GSDKState) {
    if (newState === this.state) {
      return;
    }
    this.state = newState;
    console.log(`GSDK: State changed to ${newState}`);
  }

  public getState(): GSDKState {
    return this.state;
  }

  public setHealthy(newHealthState: boolean) {
    this.healthy = newHealthState;
  }

  public async readyForPlayers(): Promise<void> {
    // TODO - implement this
  }

  public getConnectionInfo() {
    return this.config.gameServerConnectionInfo;
  }

  public shutdown() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    this.emit('shutdown');
  }
}