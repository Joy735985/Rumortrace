// Network Graph TypeScript Interfaces

export type NodeStatus = 'unseen' | 'shared' | 'reacted' | 'factchecked' | 'seed';

export interface NetworkNode {
  id: number;
  label: string;
  status: NodeStatus;
  timestamp: string | null;
}

export interface NetworkEdge {
  source: number;
  target: number;
}

export interface NetworkGraphData {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
}

export interface NetworkStats {
  totalNodes: number;
  totalShares: number;
  totalReacts: number;
  factcheckViews: number;
}

// D3 specific types for simulation
export interface D3NetworkNode extends NetworkNode {
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface D3NetworkEdge {
  source: D3NetworkNode | number;
  target: D3NetworkNode | number;
}

// Node colors for the legend and graph
export const NODE_COLORS: Record<NodeStatus, string> = {
  unseen: '#9CA3AF',     // Gray
  shared: '#EF4444',     // Red
  factchecked: '#22C55E', // Green
  reacted: '#EAB308',    // Yellow
  seed: '#3B82F6',       // Blue
};

export const STATUS_LABELS: Record<NodeStatus, string> = {
  unseen: 'Not Seen',
  shared: 'Shared',
  factchecked: 'Viewed Fact-Check',
  reacted: 'Reacted Only',
  seed: 'Seed Node',
};
