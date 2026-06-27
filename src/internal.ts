import type { GSDKState } from "./common";
import type { GSDKConfig } from "./config";
import { getNextState, submitHeartbeat } from "./heartbeat";
import { sendSdkInfo } from "./metrics";

export class InternalSDK {
  private config: GSDKConfig;
  private state: GSDKState = 'Initializing';
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(config: GSDKConfig) {
    this.config = config;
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
      CurrentGameHealth: 'Healthy',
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
  }
}