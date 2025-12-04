/**
 * AG-UI Client
 * 
 * Client wrapper for communicating with AG-UI compatible agents.
 * Uses the improved AgUiClient from @agentic-crew/ag-ui-helpers
 */

import type { RunAgentResponse, AgUiEvent } from '@agentic-crew/types';
import { createAgUiClient, type AgUiClient } from '@agentic-crew/ag-ui-helpers';

// Create a singleton client instance
let clientInstance: AgUiClient | null = null;

function getClient(): AgUiClient {
  if (!clientInstance) {
    const baseUrl =
      process.env.NEXT_PUBLIC_COORDINATOR_URL || 'http://localhost:3001';
    clientInstance = createAgUiClient(baseUrl);
  }
  return clientInstance;
}

/**
 * Send a message to the coordinator agent (non-streaming)
 */
export async function sendMessage(
  message: string,
  conversationId?: string
): Promise<RunAgentResponse> {
  return getClient().sendMessage(message, conversationId);
}

/**
 * Send a message to the coordinator agent with streaming response
 */
export async function sendMessageStream(
  message: string,
  conversationId: string | undefined,
  onEvent: (event: AgUiEvent) => void
): Promise<void> {
  return getClient().sendMessageStream(message, conversationId, onEvent);
}

/**
 * Check if the coordinator is healthy
 */
export async function checkHealth(): Promise<boolean> {
  return getClient().checkHealth();
}

