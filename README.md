# Unofficial PlayFab Node GSDK

## 1. Overview:

Unofficial Node.js GSDK (Game Server SDK) for PlayFab Multiplayer Servers.

> This SDK is a community-driven implementation of the PlayFab Game Server SDK for Node.js, and this project is not affiliated with or endorsed by PlayFab.

## 2. NPM support:

You may install the SDK with npm by running:

`npm install @community-fabs/playfab-gsdk`

## 3. Features

- Written in TypeScript with full type definitions
- Promises / `await`able API design
- Ships as an ES Module bundle
- Dependency-free
- Native file system logging

## 4. Usage

### Basic example

```typescript
import { gsdk } from '@community-fabs/playfab-gsdk';

async function main() {
  // Initializes the SDK
  await gsdk.initialize();

  // Here, you can load your game server's assets and game server state, pull title data, etc.

  // Tells the PlayFab VM Agent that our server is ready for players, begins the heartbeat loop, and waits for a state change
  await gsdk.start();

  // At this point, the server is Active and ready for players
  console.log('Game Server is ready!');
  
  const initialPlayers = gsdk.getInitialPlayers();
  console.log('Initial players:', initialPlayers);

  // Update server health or connected players
  gsdk.setHealthy(true);
}

main().catch(console.error);
```

### Example with Event Listeners

```typescript
import { gsdk } from '@community-fabs/playfab-gsdk';

// Listen to scheduled maintenance events
gsdk.on('maintenanceScheduled', ({ scheduledAt }) => {
  console.warn(`Maintenance scheduled at: ${scheduledAt}`);
});

// Listen to shutdown events
gsdk.on('shutdown', () => {
  console.log('Server is shutting down...');
  process.exit(0);
});

await gsdk.start();
```

## 5. Acknowledgements

- The PlayFab team

## 6. Copyright and Licensing Information:

Apache License --
Version 2.0, January 2004
http://www.apache.org/licenses/

Full details available within the LICENSE file.
