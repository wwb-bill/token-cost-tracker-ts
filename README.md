# token-cost-tracker-ts

Track LLM API costs per project, session, agent. Zero-dependency TypeScript.

## Features

- **`record(model, inputTokens, outputTokens, agentId, sessionId)`** — log one call
- **`report()`** — totals by agent, by model, per session
- **`setBudget(limit)` / `budgetStatus()`** — budget with exceeded flag
- **`sessionCost(sessionId)`** — per-session spend accessor
- 3 models built in (`gpt-4o`, `gpt-4o-mini`, `claude-sonnet-5`); unknown models fall back to a default rate

## Install

```bash
npm install token-cost-tracker-ts
```

## Usage

```typescript
import { CostTracker } from "token-cost-tracker-ts";

const ct = new CostTracker();
ct.record("gpt-4o-mini", 1000, 500, "agent-a", "s1");
ct.setBudget(0.5);

ct.report();          // { totalCost, byAgent, byModel, sessions }
ct.budgetStatus();    // { limit, spent, remaining, exceeded }
ct.sessionCost("s1"); // number
```

## API

| Method | Description |
|--------|-------------|
| `record(model, in, out, agentId, sessionId)` | Log one call, returns entry |
| `report()` | Cost breakdown by agent/model/session |
| `totalCost()` / `count()` | Convenience accessors |
| `setBudget(limit)` | Set a spend cap |
| `budgetStatus()` | `{ limit, spent, remaining, exceeded }` |
| `sessionCost(sessionId)` | Total for one session |
| `clear()` | Reset all state |

## Test

```bash
npm install
npm test
```

MIT
