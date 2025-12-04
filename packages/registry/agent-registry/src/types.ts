/**
 * Agent Registry Types
 */

/**
 * Status of an agent in the registry
 */
export type AgentStatus = 'active' | 'inactive' | 'unhealthy';

/**
 * Protocol supported by the agent
 */
export type AgentProtocol = 'A2A' | 'HTTP' | 'gRPC';

/**
 * Metadata for agent registration
 */
export interface AgentMetadata {
  version?: string;
  description?: string;
  [key: string]: unknown;
}

/**
 * Agent registration information
 */
export interface AgentRegistration {
  id: string;
  name: string;
  url: string;
  capabilities: string[];
  protocol: AgentProtocol;
  status: AgentStatus;
  metadata?: AgentMetadata;
  registeredAt: string;
  lastHeartbeat: string;
}

/**
 * Request to register an agent
 */
export interface AgentRegistrationRequest {
  id: string;
  name: string;
  url: string;
  capabilities: string[];
  protocol?: AgentProtocol;
  metadata?: AgentMetadata;
}

/**
 * Response when listing agents
 */
export interface AgentListResponse {
  agents: AgentRegistration[];
  total: number;
}

