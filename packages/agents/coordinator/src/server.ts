import express, { Request, Response } from 'express';
import cors from 'cors';
import {
  RunAgentRequest,
  RunAgentResponse,
  createMessage,
  generateId,
} from '@agentic-crew/types';
import {
  AgUiStream,
  validateAgUiRequest,
  errorToHttpResponse,
} from '@agentic-crew/ag-ui-helpers';
import { createLLMProviderFromEnv, type LLMProvider } from '@agentic-crew/llm-providers';
import { handleLLM, handleLLMStream } from './llm/index.js';


const app = express();
const PORT = process.env.PORT || 3001;

// Initialize LLM provider (optional - can be null if not configured)
let llmProvider: LLMProvider | null = null;
try {
  llmProvider = createLLMProviderFromEnv();
  if (llmProvider) {
    console.log(`✅ LLM Provider initialized: ${llmProvider.getName()}`);
  } else {
    console.log('⚠️  No LLM provider configured. Using mock responses.');
    console.log('   Set LLM_PROVIDER and API keys to enable real LLM responses.');
  }
} catch (error) {
  console.warn('⚠️  Failed to initialize LLM provider:', error instanceof Error ? error.message : error);
  console.log('   Coordinator will use mock responses.');
}

// Middleware
app.use(cors());
app.use(express.json());

/**
 * Health check endpoint
 */
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', agent: 'coordinator', version: '0.1.0' });
});

/**
 * AG-UI endpoint - Non-streaming
 * Receives a message and returns a complete response
 */
app.post('/api/run', validateAgUiRequest, async (req: Request, res: Response) => {
  try {
    const body = req.body as RunAgentRequest;
    const runId = generateId();
    const conversationId = body.conversationId ?? generateId();

    const userMessage = createMessage('user', body.message);

    let responseMessage: ReturnType<typeof createMessage>;

    if (llmProvider && llmProvider.isConfigured()) {
      // Use real LLM
      responseMessage = await handleLLM(
        llmProvider,
        userMessage,
        conversationId,
        body.context?.messages
      );
    } else {
      // Fallback to mock response
      responseMessage = createMessage(
        'assistant',
        `[Coordinator] Received your message: "${body.message}". This is a placeholder response. Configure LLM_PROVIDER and API keys to enable real responses.`
      );
    }

    const response: RunAgentResponse = {
      runId,
      conversationId,
      message: responseMessage,
      status: 'completed',
    };

    res.json(response);
  } catch (error) {
    const { statusCode, body } = errorToHttpResponse(error);
    res.status(statusCode).json(body);
  }
});

/**
 * AG-UI endpoint - Streaming (Server-Sent Events)
 * Returns a stream of events as the agent processes the request
 */
app.post('/api/run/stream', validateAgUiRequest, async (req: Request, res: Response) => {
  const stream = new AgUiStream(res);

  // Handle client disconnection
  stream.onClose(() => {
    console.log(`Stream closed for run ${stream.getRunId()}`);
  });

  try {
    const body = req.body as RunAgentRequest;
    const conversationId = body.conversationId ?? generateId();
    const userMessage = createMessage('user', body.message);

    // Start the stream
    stream.start();

    if (llmProvider && llmProvider.isConfigured()) {
      // Use real LLM with streaming
      console.log(`[Coordinator] Using LLM provider: ${llmProvider.getName()}`);
      await handleLLMStream(
        llmProvider,
        userMessage,
        conversationId,
        stream,
        body.context?.messages
      );
    } else {
      console.log('[Coordinator] LLM provider not available, using mock response');
      // Fallback to mock streaming response
      const responseText = `[Coordinator] Processing: "${body.message}". This is a placeholder response. Configure LLM_PROVIDER and API keys to enable real streaming responses.`;
      const chunks = responseText.split(' ');

      for (const chunk of chunks) {
        if (!stream.isStreamActive()) {
          break; // Client disconnected
        }
        
        await new Promise(resolve => setTimeout(resolve, 50)); // Simulate processing delay
        stream.chunk(chunk + ' ');
      }

      // Send complete message
      if (stream.isStreamActive()) {
        const responseMessage = createMessage('assistant', responseText);
        stream.message(responseMessage);
        stream.complete();
      }
    }
  } catch (error) {
    console.error('[Coordinator] Error in stream endpoint:', error);
    stream.fail(error);
  }
});

/**
 * Start the server
 */
export function startServer() {
  app.listen(PORT, () => {
    console.log(`🤖 Coordinator Agent running on http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health`);
    console.log(`   AG-UI:  POST http://localhost:${PORT}/api/run`);
    console.log(`   Stream: POST http://localhost:${PORT}/api/run/stream`);
    if (llmProvider) {
      console.log(`   LLM:    ${llmProvider.getName()} (configured)`);
    } else {
      console.log(`   LLM:    Not configured (using mock responses)`);
      console.log(`   Hint:   Set LLM_PROVIDER and API keys to enable real LLM`);
    }
  });
}

export { app };

