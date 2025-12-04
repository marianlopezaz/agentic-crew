/**
 * Request validation middleware for AG-UI protocol
 */

import type { Request, Response, NextFunction } from 'express';
import type { RunAgentRequest, Message, ConversationId } from '@agentic-crew/types';
import { AgUiValidationError } from './errors.js';

/**
 * Validate that a value is a string
 */
function isValidString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

/**
 * Validate conversation ID format
 */
function isValidConversationId(value: unknown): value is ConversationId {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Validate message object structure
 */
function isValidMessage(value: unknown): value is Message {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const msg = value as Record<string, unknown>;

  return (
    isValidString(msg.id) &&
    ['user', 'assistant', 'system'].includes(String(msg.role)) &&
    typeof msg.content === 'string' &&
    typeof msg.createdAt === 'string'
  );
}

/**
 * Validate RunAgentRequest structure
 */
export function validateRunAgentRequest(body: unknown): body is RunAgentRequest {
  if (!body || typeof body !== 'object') {
    throw new AgUiValidationError('Request body must be an object', {
      body: typeof body,
    });
  }

  const request = body as Record<string, unknown>;
  const errors: string[] = [];

  // Validate message field (required)
  if (!('message' in request)) {
    errors.push('Missing required field: message');
  } else if (!isValidString(request.message)) {
    errors.push('Field "message" must be a non-empty string');
  }

  // Validate conversationId (optional, but if present must be valid)
  if ('conversationId' in request && request.conversationId !== undefined) {
    if (!isValidConversationId(request.conversationId)) {
      errors.push('Field "conversationId" must be a non-empty string');
    }
  }

  // Validate context (optional)
  if ('context' in request && request.context !== undefined) {
    if (typeof request.context !== 'object' || request.context === null) {
      errors.push('Field "context" must be an object');
    } else {
      const context = request.context as Record<string, unknown>;

      // Validate messages array if present
      if ('messages' in context && context.messages !== undefined) {
        if (!Array.isArray(context.messages)) {
          errors.push('Field "context.messages" must be an array');
        } else {
          context.messages.forEach((msg, index) => {
            if (!isValidMessage(msg)) {
              errors.push(`Invalid message at index ${index} in context.messages`);
            }
          });
        }
      }

      // Validate metadata if present
      if ('metadata' in context && context.metadata !== undefined) {
        if (typeof context.metadata !== 'object' || context.metadata === null) {
          errors.push('Field "context.metadata" must be an object');
        }
      }
    }
  }

  if (errors.length > 0) {
    throw new AgUiValidationError('Invalid request structure', {
      errors,
    });
  }

  return true;
}

/**
 * Express middleware to validate AG-UI requests
 * 
 * Usage:
 * ```typescript
 * app.post('/api/run', validateAgUiRequest, (req, res) => {
 *   const request = req.body as RunAgentRequest;
 *   // request is now validated
 * });
 * ```
 */
export function validateAgUiRequest(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    validateRunAgentRequest(req.body);
    next();
  } catch (error) {
    if (error instanceof AgUiValidationError) {
      res.status(400).json({
        error: error.message,
        code: error.code,
        details: error.details,
      });
    } else {
      next(error);
    }
  }
}

