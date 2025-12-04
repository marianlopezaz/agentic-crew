/**
 * AG-UI Protocol Types
 * 
 * AG-UI (Agent-UI) is a protocol for communication between user interfaces
 * and AI agents. This implementation is based on the AG-UI specification.
 * 
 * @see https://docs.ag-ui.com/
 */

// ============================================================================
// Base Types
// ============================================================================

/**
 * Unique identifier for messages, conversations, etc.
 */
export type MessageId = string;
export type ConversationId = string;
export type AgentId = string;

/**
 * Role of the message sender
 */
export type MessageRole = 'user' | 'assistant' | 'system';

/**
 * Status of an agent run/response
 */
export type RunStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

// ============================================================================
// Messages
// ============================================================================

/**
 * A single message in a conversation
 */
export interface Message {
  id: MessageId;
  role: MessageRole;
  content: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

/**
 * A conversation thread containing messages
 */
export interface Conversation {
  id: ConversationId;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

// ============================================================================
// AG-UI Events (Server → Client)
// ============================================================================

/**
 * Base event structure for AG-UI streaming events
 */
export interface BaseEvent {
  type: string;
  timestamp: string;
}

/**
 * Event: Run started
 */
export interface RunStartedEvent extends BaseEvent {
  type: 'run_started';
  runId: string;
}

/**
 * Event: Text chunk (streaming response)
 */
export interface TextChunkEvent extends BaseEvent {
  type: 'text_chunk';
  runId: string;
  content: string;
}

/**
 * Event: Text message completed
 */
export interface TextMessageEvent extends BaseEvent {
  type: 'text_message';
  runId: string;
  messageId: MessageId;
  content: string;
  role: MessageRole;
}

/**
 * Event: Run completed
 */
export interface RunCompletedEvent extends BaseEvent {
  type: 'run_completed';
  runId: string;
  status: 'completed';
}

/**
 * Event: Run failed
 */
export interface RunFailedEvent extends BaseEvent {
  type: 'run_failed';
  runId: string;
  status: 'failed';
  error: string;
}

/**
 * Union type for all AG-UI events
 */
export type AgUiEvent = 
  | RunStartedEvent
  | TextChunkEvent
  | TextMessageEvent
  | RunCompletedEvent
  | RunFailedEvent;

// ============================================================================
// AG-UI Requests (Client → Server)
// ============================================================================

/**
 * Request to run an agent with a message
 */
export interface RunAgentRequest {
  conversationId?: ConversationId;
  message: string;
  context?: {
    messages?: Message[];
    metadata?: Record<string, unknown>;
  };
}

/**
 * Response for non-streaming agent run
 */
export interface RunAgentResponse {
  runId: string;
  conversationId: ConversationId;
  message: Message;
  status: RunStatus;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Create a new message object
 */
export function createMessage(
  role: MessageRole,
  content: string,
  id?: MessageId
): Message {
  return {
    id: id ?? generateId(),
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Create a new conversation object
 */
export function createConversation(
  messages: Message[] = [],
  id?: ConversationId
): Conversation {
  const now = new Date().toISOString();
  return {
    id: id ?? generateId(),
    messages,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Create an AG-UI event with timestamp
 */
export function createEvent<T extends AgUiEvent>(
  event: Omit<T, 'timestamp'>
): T {
  return {
    ...event,
    timestamp: new Date().toISOString(),
  } as T;
}

