/**
 * Heartbeat monitoring and cleanup
 */

import { getStorage } from './storage.js';

const DEFAULT_CHECK_INTERVAL = 30000; // 30 seconds

/**
 * Start the heartbeat checker that periodically marks inactive agents
 */
export function startHeartbeatChecker(
  intervalMs: number = DEFAULT_CHECK_INTERVAL
): NodeJS.Timeout {
  const storage = getStorage();

  const checkInterval = setInterval(() => {
    const markedInactive = storage.checkHeartbeats();
    
    if (markedInactive > 0) {
      console.log(
        `[Registry] Marked ${markedInactive} agent(s) as inactive due to missing heartbeat`
      );
    }
  }, intervalMs);

  console.log(
    `[Registry] Heartbeat checker started (checking every ${intervalMs / 1000}s)`
  );

  return checkInterval;
}

/**
 * Stop the heartbeat checker
 */
export function stopHeartbeatChecker(interval: NodeJS.Timeout): void {
  clearInterval(interval);
  console.log('[Registry] Heartbeat checker stopped');
}

