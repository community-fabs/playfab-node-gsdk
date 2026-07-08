import { describe, it, expect } from '@jest/globals';
import { DEFAULT_REQUEST_HEADERS } from '../src/common';

describe('Common Constants', () => {
  it('should have correct default headers', () => {
    expect(DEFAULT_REQUEST_HEADERS['User-Agent']).toContain('Microsoft PlayFab Game SDK');
    expect(DEFAULT_REQUEST_HEADERS['Content-Type']).toBe('application/json');
  });
});
