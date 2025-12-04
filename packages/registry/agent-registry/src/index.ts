/**
 * @agentic-crew/agent-registry
 * 
 * Agent Registry - Central service for agent discovery and registration
 */

import 'dotenv/config';
import { startServer } from './server.js';
import { startHeartbeatChecker } from './heartbeat.js';

// Start heartbeat checker
const heartbeatInterval = startHeartbeatChecker();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[Registry] Shutting down...');
  clearInterval(heartbeatInterval);
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[Registry] Shutting down...');
  clearInterval(heartbeatInterval);
  process.exit(0);
});

// Start the server
startServer();

