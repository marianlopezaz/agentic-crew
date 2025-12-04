/**
 * Agent Registry Storage
 * 
 * In-memory storage for agent registrations.
 * TODO: Add persistence layer (Redis, DB, etc.)
 */

import type { AgentRegistration, AgentStatus } from './types.js';

class AgentRegistryStorage {
  private agents: Map<string, AgentRegistration> = new Map();
  private readonly heartbeatTimeout: number;

  constructor(heartbeatTimeoutSeconds: number = 60) {
    this.heartbeatTimeout = heartbeatTimeoutSeconds * 1000; // Convert to ms
  }

  /**
   * Add or update an agent registration
   */
  register(agent: AgentRegistration): void {
    this.agents.set(agent.id, agent);
  }

  /**
   * Get an agent by ID
   */
  get(id: string): AgentRegistration | undefined {
    return this.agents.get(id);
  }

  /**
   * Check if an agent exists
   */
  has(id: string): boolean {
    return this.agents.has(id);
  }

  /**
   * Remove an agent from the registry
   */
  unregister(id: string): boolean {
    return this.agents.delete(id);
  }

  /**
   * List all agents, optionally filtered by status
   */
  list(status?: AgentStatus): AgentRegistration[] {
    const agents = Array.from(this.agents.values());
    
    if (status) {
      return agents.filter(agent => agent.status === status);
    }
    
    return agents;
  }

  /**
   * Find agents by capability
   */
  findByCapability(capability: string, status?: AgentStatus): AgentRegistration[] {
    let agents = this.list(status);
    
    return agents.filter(agent => 
      agent.capabilities.includes(capability)
    );
  }

  /**
   * Update agent's last heartbeat timestamp
   */
  updateHeartbeat(id: string): boolean {
    const agent = this.agents.get(id);
    if (!agent) {
      return false;
    }

    agent.lastHeartbeat = new Date().toISOString();
    // Mark as active if it was inactive
    if (agent.status === 'inactive') {
      agent.status = 'active';
    }

    return true;
  }

  /**
   * Mark agents as inactive if they haven't sent heartbeat
   */
  checkHeartbeats(): number {
    const now = Date.now();
    let markedInactive = 0;

    for (const agent of this.agents.values()) {
      const lastHeartbeat = new Date(agent.lastHeartbeat).getTime();
      const timeSinceHeartbeat = now - lastHeartbeat;

      if (timeSinceHeartbeat > this.heartbeatTimeout && agent.status === 'active') {
        agent.status = 'inactive';
        markedInactive++;
      }
    }

    return markedInactive;
  }

  /**
   * Get total number of registered agents
   */
  count(): number {
    return this.agents.size;
  }

  /**
   * Clear all agents (useful for testing)
   */
  clear(): void {
    this.agents.clear();
  }
}

// Singleton instance
let storageInstance: AgentRegistryStorage | null = null;

/**
 * Get the storage instance
 */
export function getStorage(heartbeatTimeout?: number): AgentRegistryStorage {
  if (!storageInstance) {
    storageInstance = new AgentRegistryStorage(heartbeatTimeout);
  }
  return storageInstance;
}

