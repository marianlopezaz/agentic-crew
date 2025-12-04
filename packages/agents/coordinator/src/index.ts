/**
 * @agentic-crew/coordinator
 * 
 * Coordinator Agent - The main entry point for AG-UI requests.
 * Receives user messages and delegates to appropriate Worker Agents.
 */

// Load environment variables from .env file
import 'dotenv/config';

import { startServer } from './server.js';

// Start the server when this module is run directly
startServer();

