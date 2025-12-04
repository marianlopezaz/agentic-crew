/**
 * Conversation context management
 * 
 * Manages conversation history in memory for now.
 * TODO: Add persistence layer later
 */

import type { Message, ConversationId } from '@agentic-crew/types';
import type { LLMMessage } from '@agentic-crew/llm-providers';
import { messagesToLLM } from '@agentic-crew/llm-providers';

/**
 * Conversation context storage (in-memory)
 */
class ConversationContextStore {
  private conversations: Map<ConversationId, Message[]> = new Map();
  private readonly maxMessages: number;

  constructor(maxMessages: number = 50) {
    this.maxMessages = maxMessages;
  }

  /**
   * Add a message to a conversation
   */
  addMessage(conversationId: ConversationId, message: Message): void {
    const messages = this.conversations.get(conversationId) || [];
    messages.push(message);

    // Limit conversation length
    if (messages.length > this.maxMessages) {
      // Keep the first message (usually system) and the most recent messages
      const firstMessage = messages[0];
      const recentMessages = messages.slice(-this.maxMessages + 1);
      this.conversations.set(conversationId, [firstMessage, ...recentMessages]);
    } else {
      this.conversations.set(conversationId, messages);
    }
  }

  /**
   * Get all messages for a conversation
   */
  getMessages(conversationId: ConversationId): Message[] {
    return this.conversations.get(conversationId) || [];
  }

  /**
   * Get messages formatted for LLM
   */
  getLLMMessages(conversationId: ConversationId): LLMMessage[] {
    const messages = this.getMessages(conversationId);
    return messagesToLLM(messages);
  }

  /**
   * Clear a conversation
   */
  clearConversation(conversationId: ConversationId): void {
    this.conversations.delete(conversationId);
  }

  /**
   * Check if a conversation exists
   */
  hasConversation(conversationId: ConversationId): boolean {
    return this.conversations.has(conversationId);
  }
}

// Singleton instance
const contextStore = new ConversationContextStore();

/**
 * Conversation Context Manager
 */
export class ConversationContext {
  /**
   * Add a message to the conversation context
   */
  static addMessage(conversationId: ConversationId, message: Message): void {
    contextStore.addMessage(conversationId, message);
  }

  /**
   * Get all messages for a conversation
   */
  static getMessages(conversationId: ConversationId): Message[] {
    return contextStore.getMessages(conversationId);
  }

  /**
   * Get messages formatted for LLM
   */
  static getLLMMessages(conversationId: ConversationId): LLMMessage[] {
    return contextStore.getLLMMessages(conversationId);
  }

  /**
   * Clear a conversation
   */
  static clearConversation(conversationId: ConversationId): void {
    contextStore.clearConversation(conversationId);
  }

  /**
   * Prepare messages for LLM including context
   */
  static prepareMessagesForLLM(
    conversationId: ConversationId | undefined,
    currentMessage: Message,
    contextMessages?: Message[]
  ): LLMMessage[] {
    const messages: Message[] = [];

    // Add context messages if provided
    if (contextMessages && contextMessages.length > 0) {
      messages.push(...contextMessages);
    } else if (conversationId) {
      // Get conversation history
      const history = this.getMessages(conversationId);
      messages.push(...history);
    }

    // Add current message
    messages.push(currentMessage);

    return messagesToLLM(messages);
  }
}

