# Agent Registry

Central registry service for agent discovery and registration.

## Overview

The Agent Registry is a REST API service where agents can register themselves and be discovered by other agents (especially the Coordinator).

## Features

- ✅ Agent registration and management
- ✅ Discovery by capability
- ✅ Heartbeat system for health monitoring
- ✅ Automatic cleanup of inactive agents

## API Endpoints

### Health Check
- `GET /health` - Service health status

### Agent Registration
- `POST /agents` - Register a new agent
- `PUT /agents/:id` - Update agent registration
- `DELETE /agents/:id` - Unregister an agent

### Discovery
- `GET /agents` - List all agents
- `GET /agents?capability=data` - Filter by capability
- `GET /agents/:id` - Get specific agent

### Heartbeat
- `POST /agents/:id/heartbeat` - Send heartbeat to keep agent active

## Configuration

Environment variables:
- `PORT` - Server port (default: 3002)
- `HEARTBEAT_TIMEOUT` - Seconds without heartbeat before marking inactive (default: 60)

## Example Registration

```bash
curl -X POST http://localhost:3002/agents \
  -H "Content-Type: application/json" \
  -d '{
    "id": "data-agent-1",
    "name": "Data Agent",
    "url": "http://data-agent:3002",
    "capabilities": ["data", "query", "analysis"],
    "protocol": "A2A",
    "metadata": {
      "version": "0.1.0",
      "description": "Handles data queries and analysis"
    }
  }'
```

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

