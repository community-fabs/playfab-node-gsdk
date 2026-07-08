import { describe, it, expect } from '@jest/globals';
import { PlayFabMultiplayerSDK } from '../src/index';

describe('PlayFabMultiplayerSDK', () => {
  it('should initialize with empty configuration', () => {
    const config = PlayFabMultiplayerSDK.getConfig();
    expect(config).toBeInstanceOf(Map);
    expect(config.size).toBe(0);
  });

  it('should initialize with no connection info', () => {
    expect(PlayFabMultiplayerSDK.getConnectionInfo()).toBeUndefined();
  });

  it('should initialize with no initial players', () => {
    expect(PlayFabMultiplayerSDK.getInitialPlayers()).toEqual([]);
  });

  it('should accept player updates without error', () => {
    expect(() => {
      PlayFabMultiplayerSDK.updateConnectedPlayers([{ playerId: '123' }]);
    }).not.toThrow();
  });

  it('should accept health updates without error', () => {
    expect(() => {
      PlayFabMultiplayerSDK.setHealthy(false);
      PlayFabMultiplayerSDK.setHealthy(true);
    }).not.toThrow();
  });
});
