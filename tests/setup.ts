import { jest } from '@jest/globals';

jest.mock('../src/logger', () => {
  return {
    HybridLogger: jest.fn().mockImplementation(() => {
      return {
        start: jest.fn(),
        log: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
        stop: jest.fn()
      };
    })
  };
});
