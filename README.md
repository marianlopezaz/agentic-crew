# Agentic Crew

A modular architecture for AI conversational agents.

## Overview

This monorepo contains the components for building and deploying conversational AI agents using the AG-UI and A2A protocols.

## Structure

```
packages/
├── channels/           # Communication channels (UI interfaces & bridges)
│   ├── web/           # Next.js web chat interface
│   └── slack/         # Slack integration (coming soon)
├── agents/            # AI agents
│   └── coordinator/   # Main coordinator agent (AG-UI server)
└── shared/            # Shared packages
    ├── ag-ui-helpers/ # AG-UI protocol helpers
    ├── llm-providers/ # LLM provider abstractions
    └── types/         # TypeScript types (AG-UI protocol, etc.)
```

## Communication Flow

```
User → [Channel (Web/Slack/etc.)] → AG-UI Protocol → [Coordinator Agent] → A2A → [Worker Agents]
```

## Getting Started

### Prerequisites

- Node.js >= 18
- Yarn 1.x (or Yarn 4.x)

### Installation

```bash
yarn install
```

### Configuration

#### LLM Configuration (Optional)

To enable real LLM responses instead of mock responses, configure the coordinator:

1. Navigate to `packages/agents/coordinator/`
2. Create a `.env` file:
   ```bash
   LLM_PROVIDER=openai
   OPENAI_API_KEY=your_api_key_here
   LLM_MODEL=gpt-4o-mini
   ```
3. Get your OpenAI API key from https://platform.openai.com/api-keys

If no LLM is configured, the coordinator will use mock responses (useful for development).

### Development

Run all services:
```bash
yarn dev
```

Or run individually:
```bash
yarn dev:coordinator  # Start coordinator agent (port 3001)
yarn dev:web          # Start web channel (port 3000)
```

## Architecture

- **Channels**: Entry points for user communication. The web channel is a Next.js frontend; other channels (like Slack) are backend services that bridge external platforms to AG-UI.
- **Coordinator Agent**: The main backend that receives AG-UI requests and can:
  - Generate responses using LLMs (OpenAI, Anthropic, Gemini)
  - Delegate to worker agents via A2A protocol (coming soon)
  - Manage conversation context
- **Worker Agents**: Specialized agents that perform specific tasks (coming soon).

## Protocols

- **AG-UI**: Agent-UI protocol for frontend ↔ agent communication
- **A2A**: Agent-to-Agent protocol for agent ↔ agent communication (Google's protocol)

