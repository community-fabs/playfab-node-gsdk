import { InternalSDK } from './internal';
import { loadConfig } from './config';

/**
 * Initializes the GSDK by loading configuration and starting the state machine.
 */
export async function initialize() {
  try {
    const config = await loadConfig();
    const stateMachine = new InternalSDK(config);
    await stateMachine.start();
    return stateMachine;
  } catch (error) {
    console.error('Failed to initialize GSDK:', error);
    throw error;
  }
}