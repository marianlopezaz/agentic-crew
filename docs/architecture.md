# Agentic Crew Architecture

## Overview

Agentic Crew is a modular architecture for building and deploying conversational AI agents. It uses standardized protocols for communication:

- **AG-UI Protocol**: For UI ↔ Agent communication
- **A2A Protocol**: For Agent ↔ Agent communication (coming soon)

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              User Interfaces                                 │
├─────────────┬─────────────┬─────────────┬─────────────────────────────────────┤
│   Web UI    │    Slack    │    Email    │         Other Channels              │
│  (Next.js)  │  (Bridge)   │  (Bridge)   │                                     │
└──────┬──────┴──────┬──────┴──────┬──────┴───────────────────────────────────────┘
       │             │             │
       │        AG-UI Protocol     │
       │             │             │
       └─────────────┼─────────────┘
                     │
                     ▼
        ┌────────────────────────┐
        │   Coordinator Agent    │ ◄─── Queries Agent Registry
        │   (AG-UI Server)       │      for available agents
        └────────────┬───────────┘
                     │
                A2A Protocol
                     │
       ┌─────────────┼─────────────┐
       │             │             │
       ▼             ▼             ▼
┌────────────┐ ┌────────────┐ ┌────────────┐
│   Data     │ │   Offer    │ │    n8n     │
│   Agent    │ │  Explainer │ │  (via A2A  │
│            │ │   Agent    │ │  Adapter)  │
└────────────┘ └────────────┘ └────────────┘
```

## Components

### Channels

Channels are the entry points for user communication. They translate user input into AG-UI protocol messages.

| Channel | Type | Description |
|---------|------|-------------|
| Web | Frontend (Next.js) | Direct UI that users interact with |
| Slack | Backend Service | Bridge that translates Slack webhooks ↔ AG-UI |
| Email | Backend Service | Bridge that processes emails ↔ AG-UI |

### Coordinator Agent

The central orchestrator that:
1. Receives AG-UI requests from channels
2. Queries the Agent Registry for available worker agents
3. Delegates tasks to appropriate agents via A2A protocol
4. Aggregates responses and returns to the channel

### Worker Agents

Specialized agents that perform specific tasks:
- **Data Agent**: Handles data queries and analysis
- **Offer Explainer Agent**: Explains offers and recommendations
- **n8n Workflows**: Automated workflows accessible via A2A adapter

### Agent Registry

Central registry where agents register themselves for discovery. The Coordinator queries this to find appropriate agents for each task.

## Protocols

### AG-UI Protocol

Used for communication between UIs and the Coordinator Agent.

**Events (Server → Client):**
- `run_started`: Agent has started processing
- `text_chunk`: Streaming text response
- `text_message`: Complete message
- `run_completed`: Processing finished
- `run_failed`: Processing failed

**Requests (Client → Server):**
- `RunAgentRequest`: Send a message to the agent

### A2A Protocol

Google's Agent-to-Agent protocol for communication between agents. (Implementation coming soon)

## Directory Structure

```
packages/
├── channels/
│   ├── web/           # Next.js frontend
│   └── slack/         # Slack bridge service
├── agents/
│   └── coordinator/   # Main coordinator agent
└── shared/
    └── types/         # Shared TypeScript types
```

## Getting Started

1. Install dependencies: `yarn install`
2. Start development: `yarn dev`
3. Open http://localhost:3000 for the web channel
4. Coordinator runs on http://localhost:3001

## Future Additions

- [ ] A2A Protocol implementation
- [ ] Agent Registry service
- [ ] Worker Agents (Data, Offer Explainer)
- [ ] n8n A2A Adapter
- [ ] Tool Registry (MCP)
- [ ] Authentication & Authorization
- [ ] Agent Memory
- [ ] Kubernetes deployment configs
- [ ] OpenTelemetry integration

