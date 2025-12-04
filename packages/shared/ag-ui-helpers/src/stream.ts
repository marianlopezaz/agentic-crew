/**
 * AgUiStream - Helper class for sending AG-UI events via Server-Sent Events (SSE)
 */

import type { Response } from 'express';
import type {
  AgUiEvent,
  Message,
  TextChunkEvent,
  TextMessageEvent,
  RunCompletedEvent,
} from '@agentic-crew/types';
import { createEvent, generateId } from '@agentic-crew/types';
import { errorToFailedEvent } from './errors.js';

/**
 * Helper class for managing AG-UI streaming responses
 */
export class AgUiStream {
  private runId: string;
  private isActive: boolean = true;

  constructor(
    private readonly res: Response,
    runId?: string
  ) {
    this.runId = runId ?? generateId();
    this.setupHeaders();
  }

  /**
   * Get the run ID for this stream
   */
  getRunId(): string {
    return this.runId;
  }

  /**
   * Check if the stream is still active (connection not closed)
   */
  isStreamActive(): boolean {
    return this.isActive && !this.res.closed;
  }

  /**
   * Setup SSE headers on the response
   */
  private setupHeaders(): void {
    this.res.setHeader('Content-Type', 'text/event-stream');
    this.res.setHeader('Cache-Control', 'no-cache');
    this.res.setHeader('Connection', 'keep-alive');
    // CORS headers if needed
    if (!this.res.getHeader('Access-Control-Allow-Origin')) {
      this.res.setHeader('Access-Control-Allow-Origin', '*');
    }
  }

  /**
   * Send an AG-UI event to the client
   */
  send(event: AgUiEvent): void {
    if (!this.isStreamActive()) {
      return;
    }

    try {
      const data = JSON.stringify(event);
      this.res.write(`data: ${data}\n\n`);
    } catch (error) {
      // If write fails, mark stream as inactive
      this.isActive = false;
      console.error('Failed to write to stream:', error);
    }
  }

  /**
   * Send a run_started event
   */
  start(): void {
    this.send(
      createEvent<AgUiEvent>({
        type: 'run_started',
        runId: this.runId,
      })
    );
  }

  /**
   * Send a text_chunk event (for streaming text)
   */
  chunk(content: string): void {
    if (!content) return;
    
    this.send(
      createEvent<TextChunkEvent>({
        type: 'text_chunk',
        runId: this.runId,
        content,
      })
    );
  }

  /**
   * Send a text_message event (complete message)
   */
  message(message: Message): void {
    this.send(
      createEvent<TextMessageEvent>({
        type: 'text_message',
        runId: this.runId,
        messageId: message.id,
        content: message.content,
        role: message.role,
      })
    );
  }

  /**
   * Send a run_completed event and close the stream
   */
  complete(): void {
    if (!this.isStreamActive()) {
      return;
    }

    this.send(
      createEvent<RunCompletedEvent>({
        type: 'run_completed',
        runId: this.runId,
        status: 'completed',
      })
    );

    this.end();
  }

  /**
   * Send a run_failed event and close the stream
   */
  fail(error: unknown): void {
    if (!this.isStreamActive()) {
      return;
    }

    const failedEvent = errorToFailedEvent(error, this.runId);
    this.send(failedEvent);
    this.end();
  }

  /**
   * End the stream (close connection)
   */
  end(): void {
    if (this.res.closed) {
      return;
    }

    this.isActive = false;
    try {
      this.res.end();
    } catch (error) {
      // Stream might already be closed
      console.error('Error ending stream:', error);
    }
  }

  /**
   * Handle client disconnection
   */
  onClose(callback: () => void): void {
    this.res.on('close', () => {
      this.isActive = false;
      callback();
    });
  }
}

