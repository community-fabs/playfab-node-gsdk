export type GSDKState = 'Invalid' |
  'Initializing' |
  'StandingBy' |
  'Active' |
  'Terminating' |
  'Terminated' |
  'Quarentined';

export const DEFAULT_REQUEST_HEADERS = {
  'Content-Type': 'application/json',
  'User-Agent': 'Microsoft PlayFab Game SDK'
}

export const SDK_FLAVOR = 'Node.js'
export const SDK_VERSION = '0.0.1'