/**
 * Error handling utilities for AG-UI protocol
 */

import type { RunFailedEvent } from '@agentic-crew/types';
import { createEvent } from '@agentic-crew/types';

/**
 * Base error class for AG-UI related errors
 */
export class AgUiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 500
  ) {
    super(message);
    this.name = 'AgUiError';
  }
}

/**
 * Error when a request is invalid (400)
 */
export class AgUiValidationError extends AgUiError {
  constructor(message: string, public readonly details?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'AgUiValidationError';
  }
}

/**
 * Error when an agent run fails
 */
export class AgUiRunError extends AgUiError {
  constructor(message: string, public readonly runId: string) {
    super(message, 'RUN_ERROR', 500);
    this.name = 'AgUiRunError';
  }
}

/**
 * Convert an error to an AG-UI run_failed event
 */
export function errorToFailedEvent(
  error: unknown,
  runId: string
): RunFailedEvent {
  let errorMessage = 'An unknown error occurred';
  
  if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === 'string') {
    errorMessage = error;
  } else if (error && typeof error === 'object' && 'message' in error) {
    errorMessage = String(error.message);
  }

  return createEvent<RunFailedEvent>({
    type: 'run_failed',
    runId,
    status: 'failed',
    error: errorMessage,
  });
}

/**
 * Convert an error to an HTTP error response
 */
export function errorToHttpResponse(error: unknown): {
  statusCode: number;
  body: { error: string; code?: string; details?: Record<string, unknown> };
} {
  if (error instanceof AgUiError) {
    return {
      statusCode: error.statusCode,
      body: {
        error: error.message,
        code: error.code,
        ...(error instanceof AgUiValidationError && error.details
          ? { details: error.details }
          : {}),
      },
    };
  }

  if (error instanceof Error) {
    return {
      statusCode: 500,
      body: {
        error: error.message,
        code: 'INTERNAL_ERROR',
      },
    };
  }

  return {
    statusCode: 500,
    body: {
      error: 'An unknown error occurred',
      code: 'UNKNOWN_ERROR',
    },
  };
}

