import { describe, it, expect } from '@jest/globals';
import { gsdk } from '../src/index';

describe('gsdk', () => {
  it('should initialize with empty configuration', () => {
    const config = gsdk.getConfig();
    expect(config).toBeInstanceOf(Map);
    expect(config.size).toBe(0);
  });

  it('should initialize with no connection info', () => {
    expect(gsdk.getConnectionInfo()).toBeUndefined();
  });

  it('should initialize with no initial players', () => {
    expect(gsdk.getInitialPlayers()).toEqual([]);
  });

  it('should accept player updates without error', () => {
    expect(() => {
      gsdk.updateConnectedPlayers([{ playerId: '123' }]);
    }).not.toThrow();
  });

  it('should accept health updates without error', () => {
    expect(() => {
      gsdk.setHealthy(false);
      gsdk.setHealthy(true);
    }).not.toThrow();
  });
});
