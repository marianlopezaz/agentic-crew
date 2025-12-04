/**
 * Factory for creating LLM providers
 */

import type { LLMProvider, LLMProviderConfig, LLMProviderType } from './types.js';
import { OpenAIProvider } from './openai.js';

/**
 * Create an LLM provider based on configuration
 */
export function createLLMProvider(
  type: LLMProviderType,
  config: LLMProviderConfig
): LLMProvider {
  switch (type) {
    case 'openai':
      return new OpenAIProvider(config);
    case 'anthropic':
      throw new Error('Anthropic provider not yet implemented');
    case 'gemini':
      throw new Error('Gemini provider not yet implemented');
    default:
      throw new Error(`Unknown LLM provider type: ${type}`);
  }
}

/**
 * Create an LLM provider from environment variables
 */
export function createLLMProviderFromEnv(): LLMProvider | null {
  const providerType = process.env.LLM_PROVIDER as LLMProviderType | undefined;
  
  if (!providerType) {
    return null;
  }

  let apiKey: string | undefined;
  const model = process.env.LLM_MODEL;

  switch (providerType) {
    case 'openai':
      apiKey = process.env.OPENAI_API_KEY;
      break;
    case 'anthropic':
      apiKey = process.env.ANTHROPIC_API_KEY;
      break;
    case 'gemini':
      apiKey = process.env.GEMINI_API_KEY;
      break;
  }

  if (!apiKey) {
    throw new Error(
      `Missing API key for LLM provider: ${providerType}. Please set the appropriate environment variable.`
    );
  }

  const config: LLMProviderConfig = {
    apiKey,
    model,
    temperature: process.env.LLM_TEMPERATURE
      ? parseFloat(process.env.LLM_TEMPERATURE)
      : undefined,
    maxTokens: process.env.LLM_MAX_TOKENS
      ? parseInt(process.env.LLM_MAX_TOKENS, 10)
      : undefined,
  };

  return createLLMProvider(providerType, config);
}

