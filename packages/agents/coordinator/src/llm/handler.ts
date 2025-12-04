/**
 * LLM Handler - Bridges LLM providers with AG-UI protocol
 */

import type { Message, ConversationId } from '@agentic-crew/types';
import type { LLMProvider } from '@agentic-crew/llm-providers';
import { AgUiStream } from '@agentic-crew/ag-ui-helpers';
import { createMessage } from '@agentic-crew/types';
import { ConversationContext } from './context.js';

/**
 * Handle a streaming LLM request and send events via AG-UI stream
 */
export async function handleLLMStream(
  llmProvider: LLMProvider,
  userMessage: Message,
  conversationId: ConversationId | undefined,
  stream: AgUiStream,
  contextMessages?: Message[]
): Promise<void> {
  try {
    console.log(`[LLM Handler] Processing message: "${userMessage.content.substring(0, 50)}..."`);
    
    // Add user message to context
    if (conversationId) {
      ConversationContext.addMessage(conversationId, userMessage);
    }

    // Prepare messages for LLM
    const llmMessages = ConversationContext.prepareMessagesForLLM(
      conversationId,
      userMessage,
      contextMessages
    );

    console.log(`[LLM Handler] Prepared ${llmMessages.length} messages for LLM`);

    // Stream from LLM
    let fullContent = '';
    let chunkCount = 0;

    for await (const chunk of llmProvider.generateStream(llmMessages)) {
      if (chunk.error) {
        console.error(`[LLM Handler] Error from LLM: ${chunk.error}`);
        throw new Error(chunk.error);
      }

      if (chunk.content) {
        fullContent += chunk.content;
        chunkCount++;
        
        // Send chunk to client
        stream.chunk(chunk.content);
      }

      if (chunk.done) {
        console.log(`[LLM Handler] Stream completed. Total chunks: ${chunkCount}, Content length: ${fullContent.length}`);
        break;
      }
    }

    // Create assistant message
    if (fullContent.trim()) {
      const assistantMessage = createMessage('assistant', fullContent.trim());

      // Add assistant message to context
      if (conversationId) {
        ConversationContext.addMessage(conversationId, assistantMessage);
      }

      // Send complete message event
      stream.message(assistantMessage);
    } else {
      console.warn('[LLM Handler] No content received from LLM');
      throw new Error('Empty response from LLM');
    }

    stream.complete();
  } catch (error) {
    console.error('[LLM Handler] Error:', error);
    stream.fail(error);
  }
}

/**
 * Handle a non-streaming LLM request
 */
export async function handleLLM(
  llmProvider: LLMProvider,
  userMessage: Message,
  conversationId: ConversationId | undefined,
  contextMessages?: Message[]
): Promise<Message> {
  // Add user message to context
  if (conversationId) {
    ConversationContext.addMessage(conversationId, userMessage);
  }

  // Prepare messages for LLM
  const llmMessages = ConversationContext.prepareMessagesForLLM(
    conversationId,
    userMessage,
    contextMessages
  );

  // Generate response
  const content = await llmProvider.generate(llmMessages);

  if (!content || !content.trim()) {
    throw new Error('Empty response from LLM');
  }

  // Create assistant message
  const assistantMessage = createMessage('assistant', content.trim());

  // Add assistant message to context
  if (conversationId) {
    ConversationContext.addMessage(conversationId, assistantMessage);
  }

  return assistantMessage;
}

