import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { InternalSDK } from '../src/internal';
import * as configModule from '../src/config';
import * as heartbeatModule from '../src/heartbeat';
import * as metricsModule from '../src/metrics';

jest.mock('../src/config');
jest.mock('../src/heartbeat');
jest.mock('../src/metrics');

const mockLoadConfig = configModule.loadConfig as jest.MockedFunction<typeof configModule.loadConfig>;
const mockLoadConnectionInfo = configModule.loadConnectionInfo as jest.MockedFunction<typeof configModule.loadConnectionInfo>;
const mockSubmitHeartbeat = heartbeatModule.submitHeartbeat as jest.MockedFunction<typeof heartbeatModule.submitHeartbeat>;
const mockSendSdkInfo = metricsModule.sendSdkInfo as jest.MockedFunction<typeof metricsModule.sendSdkInfo>;

describe('InternalSDK Tests', () => {
  let sdk: InternalSDK;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();

    process.env.GSDK_CONFIG_FILE = 'D:\\gsdkConfig.json';
    mockLoadConfig.mockResolvedValue(new Map());
    mockLoadConnectionInfo.mockResolvedValue(undefined);
    mockSubmitHeartbeat.mockResolvedValue({});
    mockSendSdkInfo.mockResolvedValue(undefined);

    sdk = new InternalSDK();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('should throw when initialized with invalid configuration', async () => {
    mockLoadConfig.mockResolvedValue(new Map());

    await expect(sdk.initialize()).rejects.toThrow("Missing heartbeatEndpoint or serverId in configuration.");
  });

  it('should start when initialized with valid configuration', async () => {
    const configMap = new Map([
      ['heartbeatEndpoint', 'heartbeatendpoint'],
      ['serverId', 'serverid'],
      ['sessionCookie', 'someCookie']
    ]);
    mockLoadConfig.mockResolvedValue(configMap);

    await sdk.initialize();

    expect(sdk.state).toBe('Initializing');
    expect(sdk.configMap.size).toBeGreaterThan(0);
    expect(sdk.initialPlayers).toHaveLength(0);
  });

  it('should update state to Active when Active is returned from heartbeat', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({ operation: 'Active' });

    const readyFn = jest.fn();
    sdk.on('ready', readyFn);

    await sdk.initialize();

    await jest.advanceTimersByTimeAsync(1000);

    expect(sdk.state).toBe('Active');
    expect(readyFn).toHaveBeenCalled();
  });

  it('should update state to Terminating when Terminate is returned from heartbeat', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({ operation: 'Terminate' });

    await sdk.initialize();
    await jest.advanceTimersByTimeAsync(1000);

    expect(sdk.state).toBe('Terminating');
  });

  it('should invoke maintenanceScheduled listener when maintenance date is returned', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({
      operation: 'Continue',
      nextScheduledMaintenanceUtc: '2018-11-12T04:11:14Z'
    });

    const maintFn = jest.fn();
    sdk.on('maintenanceScheduled', maintFn);

    await sdk.initialize();
    await jest.advanceTimersByTimeAsync(1000);

    expect(maintFn).toHaveBeenCalledWith({ scheduledAt: new Date('2018-11-12T04:11:14Z') });
  });

  it('should invoke maintenanceV2Scheduled listener when maintenance schedule is returned', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));

    const schedule = {
      DocumentIncarnation: 'IncarnationID',
      Events: [{
        EventId: 'eventID',
        EventType: 'Reboot',
        ResourceType: 'VirtualMachine',
        Resources: ['resourceName'],
        EventStatus: 'Scheduled',
        NotBefore: '2018-11-12T04:11:14Z',
        Description: 'eventDescription',
        EventSource: 'Platform',
        DurationInSeconds: 3600
      }]
    };

    mockSubmitHeartbeat.mockResolvedValue({
      operation: 'Continue',
      maintenanceSchedule: schedule as any
    });

    const maintV2Fn = jest.fn();
    sdk.on('maintenanceV2Scheduled', maintV2Fn);

    await sdk.initialize();
    await jest.advanceTimersByTimeAsync(1000);

    expect(maintV2Fn).toHaveBeenCalledWith(schedule);
  });

  it('should invoke maintenanceScheduled listener only once', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({
      operation: 'Continue',
      nextScheduledMaintenanceUtc: '2018-11-12T04:11:14Z'
    });

    const maintFn = jest.fn();
    sdk.on('maintenanceScheduled', maintFn);

    await sdk.initialize();

    await jest.advanceTimersByTimeAsync(1000);
    await jest.advanceTimersByTimeAsync(1000);
    await jest.advanceTimersByTimeAsync(1000);

    expect(maintFn).toHaveBeenCalledTimes(1);
  });

  it('should update config map when session config is returned without players', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({
      operation: 'Continue',
      sessionConfig: {
        sessionId: 'test-session',
        sessionCookie: 'awesomeCookie'
      }
    });

    await sdk.initialize();

    expect(sdk.configMap.has('sessionCookie')).toBeFalsy();

    await jest.advanceTimersByTimeAsync(1000);

    expect(sdk.configMap.get('sessionCookie')).toBe('awesomeCookie');
    expect(sdk.initialPlayers).toHaveLength(0);
  });

  it('should update config map and players when session config is returned with players', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({
      operation: 'Continue',
      sessionConfig: {
        sessionId: 'test-session',
        sessionCookie: 'awesomeCookie',
        initialPlayers: ['player1', 'player2', 'player3']
      }
    });

    await sdk.initialize();
    await jest.advanceTimersByTimeAsync(1000);

    expect(sdk.configMap.get('sessionCookie')).toBe('awesomeCookie');
    expect(sdk.initialPlayers).toEqual(['player1', 'player2', 'player3']);
  });

  it('should update config map when session config is returned with metadata', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({
      operation: 'Continue',
      sessionConfig: {
        sessionId: 'test-session',
        sessionCookie: 'awesomeCookie',
        metadata: {
          sessionMetadataKey: 'sessionMetadataValue'
        }
      }
    });

    await sdk.initialize();
    await jest.advanceTimersByTimeAsync(1000);

    expect(sdk.configMap.get('sessionCookie')).toBe('awesomeCookie');
    expect(sdk.configMap.get('sessionMetadataKey')).toBe('sessionMetadataValue');
  });

  it('should invoke shutdown listener when Terminate is returned from heartbeat', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({ operation: 'Terminate' });

    const shutdownFn = jest.fn();
    sdk.on('shutdown', shutdownFn);

    await sdk.initialize();
    await jest.advanceTimersByTimeAsync(1000);

    expect(shutdownFn).toHaveBeenCalled();
  });

  it('should send Unhealthy status when healthy flag is false', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({ operation: 'Active' });

    await sdk.initialize();
    sdk.healthy = false;

    await jest.advanceTimersByTimeAsync(1000);

    expect(mockSubmitHeartbeat).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ currentGameHealth: 'Unhealthy' })
    );
  });

  it('should send Healthy status when healthy flag is true', async () => {
    mockLoadConfig.mockResolvedValue(new Map([['heartbeatEndpoint', 'endpoint'], ['serverId', 'serverid']]));
    mockSubmitHeartbeat.mockResolvedValue({ operation: 'Active' });

    await sdk.initialize();
    sdk.healthy = true;

    await jest.advanceTimersByTimeAsync(1000);

    expect(mockSubmitHeartbeat).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ currentGameHealth: 'Healthy' })
    );
  });
});
