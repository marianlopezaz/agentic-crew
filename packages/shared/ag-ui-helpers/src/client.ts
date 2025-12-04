/**
 * Improved AG-UI Client with better API and error handling
 */

import type {
  RunAgentRequest,
  RunAgentResponse,
  AgUiEvent,
  ConversationId,
} from '@agentic-crew/types';

/**
 * Options for AgUiClient
 */
export interface AgUiClientOptions {
  baseUrl: string;
  timeout?: number;
  retries?: number;
}

/**
 * Event handler type for streaming events
 */
export type AgUiEventHandler = (event: AgUiEvent) => void;

/**
 * Improved AG-UI client with better API
 */
export class AgUiClient {
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly retries: number;

  constructor(options: AgUiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.timeout = options.timeout ?? 30000; // 30 seconds default
    this.retries = options.retries ?? 0;
  }

  /**
   * Get the base URL
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Check if the coordinator is healthy
   */
  async checkHealth(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Send a message (non-streaming)
   */
  async sendMessage(
    message: string,
    conversationId?: ConversationId
  ): Promise<RunAgentResponse> {
    const request: RunAgentRequest = {
      message,
      conversationId,
    };

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(`${this.baseUrl}/api/run`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorBody = (await response.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(
            errorBody.error || `Failed to send message: ${response.statusText}`
          );
        }

        return (await response.json()) as RunAgentResponse;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Don't retry on last attempt or if it's not a network error
        if (attempt === this.retries || (error as Error).name !== 'AbortError') {
          throw lastError;
        }

        // Wait before retrying (exponential backoff)
        await new Promise(resolve =>
          setTimeout(resolve, Math.pow(2, attempt) * 1000)
        );
      }
    }

    throw lastError || new Error('Failed to send message after retries');
  }

  /**
   * Send a message with streaming response
   */
  async sendMessageStream(
    message: string,
    conversationId: ConversationId | undefined,
    onEvent: AgUiEventHandler
  ): Promise<void> {
    const request: RunAgentRequest = {
      message,
      conversationId,
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/api/run/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(
          errorBody.error || `Failed to send message: ${response.statusText}`
        );
      }

      if (!response.body) {
        throw new Error('No response body for streaming');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Parse SSE events from buffer
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            try {
              const event = JSON.parse(data) as AgUiEvent;
              onEvent(event);
            } catch (error) {
              // Ignore parse errors for incomplete data
              console.warn('Failed to parse SSE event:', error);
            }
          }
        }
      }
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout');
      }

      throw error;
    }
  }
}

/**
 * Create a default AgUiClient instance
 */
export function createAgUiClient(baseUrl?: string): AgUiClient {
  if (baseUrl) {
    return new AgUiClient({ baseUrl });
  }

  // Try to get from environment (works in both Node.js and browser)
  const envUrl =
    (typeof process !== 'undefined' &&
      process.env?.NEXT_PUBLIC_COORDINATOR_URL) ||
    'http://localhost:3001';

  return new AgUiClient({ baseUrl: envUrl });
}

