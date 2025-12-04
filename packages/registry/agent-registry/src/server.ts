/**
 * Agent Registry HTTP Server
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import type {
  AgentRegistration,
  AgentRegistrationRequest,
  AgentListResponse,
} from './types.js';
import { getStorage } from './storage.js';

const app = express();
const PORT = process.env.PORT || 3002;
const HEARTBEAT_TIMEOUT = parseInt(process.env.HEARTBEAT_TIMEOUT || '60', 10);

// Middleware
app.use(cors());
app.use(express.json());

// Initialize storage
const storage = getStorage(HEARTBEAT_TIMEOUT);

/**
 * Validate URL format
 */
function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validate agent registration request
 */
function validateRegistrationRequest(
  body: unknown
): body is AgentRegistrationRequest {
  if (!body || typeof body !== 'object') {
    return false;
  }

  const req = body as Record<string, unknown>;

  return (
    typeof req.id === 'string' &&
    req.id.length > 0 &&
    typeof req.name === 'string' &&
    req.name.length > 0 &&
    typeof req.url === 'string' &&
    isValidUrl(req.url) &&
    Array.isArray(req.capabilities) &&
    req.capabilities.length > 0 &&
    req.capabilities.every(cap => typeof cap === 'string')
  );
}

/**
 * Health check endpoint
 */
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'agent-registry',
    version: '0.1.0',
    agentsRegistered: storage.count(),
  });
});

/**
 * Register a new agent
 * POST /agents
 */
app.post('/agents', (req: Request, res: Response) => {
  if (!validateRegistrationRequest(req.body)) {
    res.status(400).json({
      error: 'Invalid registration request',
      details:
        'Required fields: id (string), name (string), url (valid URL), capabilities (non-empty array of strings)',
    });
    return;
  }

  const request = req.body as AgentRegistrationRequest;
  const now = new Date().toISOString();

  // Check if agent already exists
  if (storage.has(request.id)) {
    res.status(409).json({
      error: 'Agent already registered',
      agentId: request.id,
    });
    return;
  }

  const agent: AgentRegistration = {
    id: request.id,
    name: request.name,
    url: request.url,
    capabilities: request.capabilities,
    protocol: request.protocol || 'A2A',
    status: 'active',
    metadata: request.metadata,
    registeredAt: now,
    lastHeartbeat: now,
  };

  storage.register(agent);

  console.log(`[Registry] Agent registered: ${agent.name} (${agent.id})`);

  res.status(201).json(agent);
});

/**
 * Update an agent registration
 * PUT /agents/:id
 */
app.put('/agents/:id', (req: Request, res: Response) => {
  const agentId = req.params.id;
  const existingAgent = storage.get(agentId);

  if (!existingAgent) {
    res.status(404).json({
      error: 'Agent not found',
      agentId,
    });
    return;
  }

  if (!validateRegistrationRequest(req.body)) {
    res.status(400).json({
      error: 'Invalid registration request',
    });
    return;
  }

  const request = req.body as AgentRegistrationRequest;

  // Ensure ID matches
  if (request.id !== agentId) {
    res.status(400).json({
      error: 'Agent ID in URL does not match ID in body',
    });
    return;
  }

  const updatedAgent: AgentRegistration = {
    ...existingAgent,
    name: request.name,
    url: request.url,
    capabilities: request.capabilities,
    protocol: request.protocol || existingAgent.protocol,
    metadata: request.metadata || existingAgent.metadata,
    lastHeartbeat: new Date().toISOString(),
  };

  storage.register(updatedAgent);

  console.log(`[Registry] Agent updated: ${updatedAgent.name} (${updatedAgent.id})`);

  res.json(updatedAgent);
});

/**
 * Unregister an agent
 * DELETE /agents/:id
 */
app.delete('/agents/:id', (req: Request, res: Response) => {
  const agentId = req.params.id;

  if (!storage.has(agentId)) {
    res.status(404).json({
      error: 'Agent not found',
      agentId,
    });
    return;
  }

  storage.unregister(agentId);

  console.log(`[Registry] Agent unregistered: ${agentId}`);

  res.status(204).send();
});

/**
 * List all agents or filter by capability
 * GET /agents?capability=data
 */
app.get('/agents', (req: Request, res: Response) => {
  const capability = req.query.capability as string | undefined;
  const status = req.query.status as 'active' | 'inactive' | undefined;

  let agents: AgentRegistration[];

  if (capability) {
    agents = storage.findByCapability(capability, status);
  } else {
    agents = storage.list(status);
  }

  const response: AgentListResponse = {
    agents,
    total: agents.length,
  };

  res.json(response);
});

/**
 * Get a specific agent by ID
 * GET /agents/:id
 */
app.get('/agents/:id', (req: Request, res: Response) => {
  const agentId = req.params.id;
  const agent = storage.get(agentId);

  if (!agent) {
    res.status(404).json({
      error: 'Agent not found',
      agentId,
    });
    return;
  }

  res.json(agent);
});

/**
 * Heartbeat endpoint - Update agent's last heartbeat
 * POST /agents/:id/heartbeat
 */
app.post('/agents/:id/heartbeat', (req: Request, res: Response) => {
  const agentId = req.params.id;

  if (!storage.has(agentId)) {
    res.status(404).json({
      error: 'Agent not found',
      agentId,
    });
    return;
  }

  const updated = storage.updateHeartbeat(agentId);

  if (!updated) {
    res.status(500).json({
      error: 'Failed to update heartbeat',
    });
    return;
  }

  res.json({
    success: true,
    agentId,
    timestamp: new Date().toISOString(),
  });
});

/**
 * Start the server
 */
export function startServer(): void {
  app.listen(PORT, () => {
    console.log(`📋 Agent Registry running on http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health`);
    console.log(`   Agents: GET http://localhost:${PORT}/agents`);
    console.log(`   Heartbeat timeout: ${HEARTBEAT_TIMEOUT}s`);
  });
}

export { app };

