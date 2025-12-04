'use client';

import { useState, useRef, useEffect } from 'react';
import type { Message, AgUiEvent } from '@agentic-crew/types';
import { createMessage, generateId } from '@agentic-crew/types';
import { sendMessageStream } from '@/lib/ag-ui-client';

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [conversationId] = useState(() => generateId());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = createMessage('user', input.trim());
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setStreamingContent('');

    try {
      await sendMessageStream(
        userMessage.content,
        conversationId,
        (event: AgUiEvent) => {
          switch (event.type) {
            case 'text_chunk':
              setStreamingContent(prev => prev + event.content);
              break;
            case 'text_message':
              // When complete message arrives, add it to messages
              const assistantMessage = createMessage(
                'assistant',
                event.content,
                event.messageId
              );
              setMessages(prev => [...prev, assistantMessage]);
              setStreamingContent('');
              break;
            case 'run_completed':
              setIsLoading(false);
              break;
            case 'run_failed':
              console.error('Run failed:', event.error);
              setIsLoading(false);
              break;
          }
        }
      );
    } catch (error) {
      console.error('Failed to send message:', error);
      setIsLoading(false);
      // Add error message
      setMessages(prev => [
        ...prev,
        createMessage('assistant', '❌ Failed to connect to coordinator. Is it running?'),
      ]);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <p>👋 Welcome to Agentic Crew</p>
            <p className="subtitle">Send a message to start chatting with the Coordinator Agent</p>
          </div>
        )}
        
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.role}`}
          >
            <div className="message-role">
              {message.role === 'user' ? '👤 You' : '🤖 Assistant'}
            </div>
            <div className="message-content">{message.content}</div>
          </div>
        ))}

        {streamingContent && (
          <div className="message assistant streaming">
            <div className="message-role">🤖 Assistant</div>
            <div className="message-content">
              {streamingContent}
              <span className="cursor">▌</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
          className="message-input"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="send-button"
        >
          {isLoading ? '...' : 'Send'}
        </button>
      </form>

      <style jsx>{`
        .chat-container {
          display: flex;
          flex-direction: column;
          height: 100%;
          max-width: 800px;
          margin: 0 auto;
        }

        .messages {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .empty-state {
          text-align: center;
          color: #64748b;
          margin: auto;
          padding: 2rem;
        }

        .empty-state p {
          margin: 0;
          font-size: 1.5rem;
        }

        .empty-state .subtitle {
          font-size: 0.9rem;
          margin-top: 0.5rem;
        }

        .message {
          padding: 1rem;
          border-radius: 12px;
          max-width: 85%;
        }

        .message.user {
          background: #3b82f6;
          color: white;
          align-self: flex-end;
        }

        .message.assistant {
          background: #1e293b;
          color: #e2e8f0;
          align-self: flex-start;
        }

        .message-role {
          font-size: 0.75rem;
          opacity: 0.7;
          margin-bottom: 0.25rem;
        }

        .message-content {
          white-space: pre-wrap;
          word-wrap: break-word;
        }

        .streaming .cursor {
          animation: blink 1s infinite;
        }

        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }

        .input-form {
          display: flex;
          gap: 0.75rem;
          padding: 1rem 1.5rem;
          border-top: 1px solid #334155;
          background: #0f172a;
        }

        .message-input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: 1px solid #334155;
          border-radius: 8px;
          background: #1e293b;
          color: #e2e8f0;
          font-size: 1rem;
          outline: none;
          transition: border-color 0.2s;
        }

        .message-input:focus {
          border-color: #3b82f6;
        }

        .message-input:disabled {
          opacity: 0.5;
        }

        .send-button {
          padding: 0.75rem 1.5rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s;
        }

        .send-button:hover:not(:disabled) {
          background: #2563eb;
        }

        .send-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}

