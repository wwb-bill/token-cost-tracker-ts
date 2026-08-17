# token-cost-tracker-ts

按项目、会话、代理跟踪 LLM API 成本。零依赖 TypeScript。

## 特性

- **`record(model, inputTokens, outputTokens, agentId, sessionId)`** — 记录一次调用
- **`report()`** — 按代理、按模型、按会话汇总
- **`setBudget(limit)` / `budgetStatus()`** — 预算与超支标记
- **`sessionCost(sessionId)`** — 单会话支出访问器
- 内置 3 个模型（`gpt-4o`、`gpt-4o-mini`、`claude-sonnet-5`）；未知模型回退到默认费率

## 安装

```bash
npm install token-cost-tracker-ts
```

## 使用

```typescript
import { CostTracker } from "token-cost-tracker-ts";

const ct = new CostTracker();
ct.record("gpt-4o-mini", 1000, 500, "agent-a", "s1");
ct.setBudget(0.5);

ct.report();          // { totalCost, byAgent, byModel, sessions }
ct.budgetStatus();    // { limit, spent, remaining, exceeded }
ct.sessionCost("s1"); // number
```

## 测试

```bash
npm install
npm test
```

MIT
