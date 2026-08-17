export interface Pricing { inputPer1k: number; outputPer1k: number; }
export interface CostEntry { model: string; inputTokens: number; outputTokens: number; cost: number; agentId: string; timestamp: number; }
export interface SessionCost { sessionId: string; totalCost: number; entries: CostEntry[]; }
export interface CostReport { totalCost: number; byAgent: Record<string, number>; byModel: Record<string, number>; sessions: SessionCost[]; }
export interface BudgetStatus { limit: number; spent: number; remaining: number; exceeded: boolean; }
