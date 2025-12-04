# Coordinator Agent

The main coordinator agent that receives AG-UI requests and delegates to LLMs or worker agents.

## Configuration

### Environment Variables

Create a `.env` file in this directory or set environment variables:

```bash
# Server Configuration
PORT=3001

# LLM Provider Configuration (Optional)
# If not configured, the coordinator will use mock responses
LLM_PROVIDER=openai  # Options: openai, anthropic, gemini

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
LLM_MODEL=gpt-4o-mini  # Optional, defaults to gpt-4o-mini

# Optional LLM Settings
LLM_TEMPERATURE=0.7  # Optional, defaults to 0.7
LLM_MAX_TOKENS=      # Optional, no limit by default

# Anthropic Configuration (when LLM_PROVIDER=anthropic)
# ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Gemini Configuration (when LLM_PROVIDER=gemini)
# GEMINI_API_KEY=your_gemini_api_key_here
```

### Quick Start with OpenAI

1. Get your OpenAI API key from https://platform.openai.com/api-keys
2. Create a `.env` file:
   ```bash
   LLM_PROVIDER=openai
   OPENAI_API_KEY=sk-your-key-here
   ```
3. Start the coordinator:
   ```bash
   yarn dev
   ```

## Features

- ✅ AG-UI Protocol support (streaming and non-streaming)
- ✅ LLM Integration (OpenAI, with Anthropic/Gemini coming soon)
- ✅ Conversation context management
- ✅ Request validation
- ✅ Error handling

## API Endpoints

- `GET /health` - Health check
- `POST /api/run` - Non-streaming request
- `POST /api/run/stream` - Streaming request (Server-Sent Events)

## Development

```bash
# Install dependencies
yarn install

# Run in development mode
yarn dev

# Build
yarn build

# Type check
yarn typecheck
```

