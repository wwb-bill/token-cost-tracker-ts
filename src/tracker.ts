import type { Pricing, CostEntry, SessionCost, CostReport, BudgetStatus } from "./types.js";

const MODEL_PRICING: Record<string, Pricing> = {
  "gpt-4o": { inputPer1k: 0.0025, outputPer1k: 0.01 },
  "gpt-4o-mini": { inputPer1k: 0.00015, outputPer1k: 0.0006 },
  "claude-sonnet-5": { inputPer1k: 0.003, outputPer1k: 0.015 },
};

export class CostTracker {
  private entries: CostEntry[] = [];
  private sessions = new Map<string, CostEntry[]>();
  private budgetLimit: number | undefined;

  record(model: string, inputTokens: number, outputTokens: number, agentId: string, sessionId: string): CostEntry {
    const p = MODEL_PRICING[model] ?? { inputPer1k: 0.001, outputPer1k: 0.004 };
    const cost = (inputTokens / 1000) * p.inputPer1k + (outputTokens / 1000) * p.outputPer1k;
    const entry: CostEntry = { model, inputTokens, outputTokens, cost: Math.round(cost * 1e6) / 1e6, agentId, timestamp: Date.now() };
    this.entries.push(entry);
    if (!this.sessions.has(sessionId)) this.sessions.set(sessionId, []);
    this.sessions.get(sessionId)!.push(entry);
    return entry;
  }

  report(): CostReport {
    const byAgent: Record<string, number> = {};
    const byModel: Record<string, number> = {};
    for (const e of this.entries) {
      byAgent[e.agentId] = (byAgent[e.agentId] ?? 0) + e.cost;
      byModel[e.model] = (byModel[e.model] ?? 0) + e.cost;
    }
    const sessions: SessionCost[] = [...this.sessions.entries()].map(([id, entries]) => ({
      sessionId: id, totalCost: Math.round(entries.reduce((s, e) => s + e.cost, 0) * 1e6) / 1e6, entries,
    }));
    return {
      totalCost: Math.round(this.entries.reduce((s, e) => s + e.cost, 0) * 1e6) / 1e6,
      byAgent: Object.fromEntries(Object.entries(byAgent).map(([k, v]) => [k, Math.round(v * 1e6) / 1e6])),
      byModel: Object.fromEntries(Object.entries(byModel).map(([k, v]) => [k, Math.round(v * 1e6) / 1e6])),
      sessions,
    };
  }

  totalCost(): number { return this.report().totalCost; }
  count(): number { return this.entries.length; }

  setBudget(limit: number): void {
    this.budgetLimit = limit;
  }

  budgetStatus(): BudgetStatus {
    const spent = this.totalCost();
    const limit = this.budgetLimit ?? Infinity;
    const remaining = Math.max(0, limit - spent);
    return {
      limit: limit === Infinity ? Infinity : Math.round(limit * 1e6) / 1e6,
      spent,
      remaining: limit === Infinity ? Infinity : Math.round(remaining * 1e6) / 1e6,
      exceeded: spent > limit,
    };
  }

  sessionCost(sessionId: string): number {
    const entries = this.sessions.get(sessionId);
    if (!entries) return 0;
    return Math.round(entries.reduce((s, e) => s + e.cost, 0) * 1e6) / 1e6;
  }

  clear(): void { this.entries = []; this.sessions.clear(); this.budgetLimit = undefined; }
}
