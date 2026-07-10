import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { loadConfig } from '../src/config';
import * as fs from 'node:fs';
import * as fsPromises from 'node:fs/promises';

jest.mock('node:fs');
jest.mock('node:fs/promises');

const mockExistsSync = fs.existsSync as jest.MockedFunction<typeof fs.existsSync>;
const mockReadFile = fsPromises.readFile as jest.MockedFunction<typeof fsPromises.readFile>;

describe('GSDKConfiguration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.GSDK_CONFIG_FILE = 'testConfig.json';
    mockExistsSync.mockReturnValue(true);
  });

  afterEach(() => {
    delete process.env.GSDK_CONFIG_FILE;
  });

  it('should parse empty game certificates correctly', async () => {
    const testConfig = {
      heartbeatEndpoint: 'heartbeatendpoint',
      sessionHostId: 'serverid',
      gameCertificates: {}
    };

    mockReadFile.mockResolvedValue(JSON.stringify(testConfig));

    const config = await loadConfig();

    expect(config.size).toBe(2);
    expect(config.get('heartbeatEndpoint')).toBe('heartbeatendpoint');
    expect(config.get('serverId')).toBe('serverid');
  });

  it('should parse multiple game certificates correctly', async () => {
    const testConfig = {
      heartbeatEndpoint: 'heartbeatendpoint',
      sessionHostId: 'serverid',
      gameCertificates: {
        'gameCert': 'onetwothree',
        'gameCert2': 'threefourfive'
      }
    };

    mockReadFile.mockResolvedValue(JSON.stringify(testConfig));

    const config = await loadConfig();

    expect(config.get('gameCert')).toBe('onetwothree');
    expect(config.get('gameCert2')).toBe('threefourfive');
  });

  it('should parse empty game ports correctly', async () => {
    const testConfig = {
      heartbeatEndpoint: 'heartbeatendpoint',
      sessionHostId: 'serverid',
      gamePorts: {}
    };

    mockReadFile.mockResolvedValue(JSON.stringify(testConfig));

    const config = await loadConfig();

    expect(config.size).toBe(2);
    expect(config.get('heartbeatEndpoint')).toBe('heartbeatendpoint');
    expect(config.get('serverId')).toBe('serverid');
  });

  it('should parse multiple game ports correctly', async () => {
    const testConfig = {
      heartbeatEndpoint: 'heartbeatendpoint',
      sessionHostId: 'serverid',
      gamePorts: {
        '8080': 'debug',
        '8081': 'debug2'
      }
    };

    mockReadFile.mockResolvedValue(JSON.stringify(testConfig));

    const config = await loadConfig();

    expect(config.get('8080')).toBe('debug');
    expect(config.get('8081')).toBe('debug2');
  });
});
