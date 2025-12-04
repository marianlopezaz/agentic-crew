/**
 * Common types and interfaces for LLM providers
 */

import type { Message, MessageRole } from '@agentic-crew/types';

/**
 * Supported LLM providers
 */
export type LLMProviderType = 'openai' | 'anthropic' | 'gemini';

/**
 * Configuration for LLM providers
 */
export interface LLMProviderConfig {
  apiKey: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * A chunk of text from LLM streaming response
 */
export interface LLMStreamChunk {
  content: string;
  done: boolean;
  error?: string;
}

/**
 * Options for generating a response
 */
export interface GenerateOptions {
  messages: LLMMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

/**
 * Message format for LLM (simplified from AG-UI Message)
 */
export interface LLMMessage {
  role: MessageRole;
  content: string;
}

/**
 * Interface that all LLM providers must implement
 */
export interface LLMProvider {
  /**
   * Generate a streaming response
   */
  generateStream(
    messages: LLMMessage[],
    options?: Partial<GenerateOptions>
  ): AsyncGenerator<LLMStreamChunk, void, unknown>;

  /**
   * Generate a complete response (non-streaming)
   */
  generate(
    messages: LLMMessage[],
    options?: Partial<GenerateOptions>
  ): Promise<string>;

  /**
   * Get the provider name
   */
  getName(): LLMProviderType;

  /**
   * Check if the provider is properly configured
   */
  isConfigured(): boolean;
}

/**
 * Convert AG-UI Message to LLM Message format
 */
export function messageToLLM(message: Message): LLMMessage {
  return {
    role: message.role,
    content: message.content,
  };
}

/**
 * Convert multiple AG-UI Messages to LLM Messages
 */
export function messagesToLLM(messages: Message[]): LLMMessage[] {
  return messages.map(messageToLLM);
}

