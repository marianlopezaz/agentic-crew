/**
 * OpenAI Provider implementation
 */

import type {
  LLMProvider,
  LLMProviderConfig,
  LLMMessage,
  LLMStreamChunk,
  GenerateOptions,
} from './types.js';

/**
 * OpenAI Provider
 */
export class OpenAIProvider implements LLMProvider {
  private readonly apiKey: string;
  private readonly defaultModel: string;
  private readonly defaultTemperature: number;
  private readonly defaultMaxTokens: number | undefined;
  private client: any; // OpenAI client (lazy loaded)

  constructor(config: LLMProviderConfig) {
    this.apiKey = config.apiKey;
    this.defaultModel = config.model || 'gpt-4o-mini';
    this.defaultTemperature = config.temperature ?? 0.7;
    this.defaultMaxTokens = config.maxTokens;
  }

  /**
   * Lazy load OpenAI client to avoid requiring it as a hard dependency
   */
  private async getClient(): Promise<any> {
    if (!this.client) {
      try {
        // Dynamic import to handle optional dependency (ES modules)
        const { OpenAI } = await import('openai');
        this.client = new OpenAI({
          apiKey: this.apiKey,
        });
      } catch (error) {
        throw new Error(
          `OpenAI SDK not found or failed to load: ${error instanceof Error ? error.message : String(error)}. Please install it: yarn add openai`
        );
      }
    }
    return this.client;
  }

  getName(): 'openai' {
    return 'openai';
  }

  isConfigured(): boolean {
    return !!this.apiKey && this.apiKey.length > 0;
  }

  async *generateStream(
    messages: LLMMessage[],
    options?: Partial<GenerateOptions>
  ): AsyncGenerator<LLMStreamChunk, void, unknown> {
    try {
      const client = await this.getClient();

      const stream = await client.chat.completions.create({
        model: this.defaultModel,
        messages: this.formatMessages(messages),
        temperature: options?.temperature ?? this.defaultTemperature,
        max_tokens: options?.maxTokens ?? this.defaultMaxTokens,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          yield {
            content,
            done: false,
          };
        }
      }

      yield {
        content: '',
        done: true,
      };
    } catch (error) {
      console.error('OpenAI streaming error:', error);
      yield {
        content: '',
        done: true,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  async generate(
    messages: LLMMessage[],
    options?: Partial<GenerateOptions>
  ): Promise<string> {
    try {
      const client = await this.getClient();

      const response = await client.chat.completions.create({
        model: this.defaultModel,
        messages: this.formatMessages(messages),
        temperature: options?.temperature ?? this.defaultTemperature,
        max_tokens: options?.maxTokens ?? this.defaultMaxTokens,
        stream: false,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error(
        `OpenAI API error: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Format LLM messages for OpenAI API
   */
  private formatMessages(messages: LLMMessage[]): Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }> {
    return messages.map((msg) => ({
      role: msg.role === 'system' ? 'system' : msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    }));
  }
}

