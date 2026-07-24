# token-cost-tracker-ts

Track LLM API costs. Per project, session, agent. 3 models built-in.

```typescript
import { CostTracker } from "token-cost-tracker-ts";
const ct = new CostTracker();
ct.record("agent-a", "gpt-4o-mini", 1000, 500);
ct.report(); // { totalCost, byAgent, byModel, sessions }
```

MIT
