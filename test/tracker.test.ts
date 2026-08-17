import { describe, it, expect } from "vitest";
import { CostTracker } from "../src/tracker.js";

describe("CostTracker", () => {
  it("records entries", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 500, "agent-a", "s1");
    expect(ct.count()).toBe(1);
  });

  it("calculates total cost", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 500, "agent-a", "s1");
    expect(ct.totalCost()).toBeGreaterThan(0);
  });

  it("reports by agent", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "agent-a", "s1");
    ct.record("gpt-4o-mini", 1000, 0, "agent-b", "s2");
    const r = ct.report();
    expect(r.byAgent["agent-a"]).toBeGreaterThan(0);
    expect(r.byAgent["agent-b"]).toBeGreaterThan(0);
  });

  it("reports by model", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "a", "s1");
    ct.record("claude-sonnet-5", 1000, 0, "a", "s1");
    const r = ct.report();
    expect(Object.keys(r.byModel)).toHaveLength(2);
  });

  it("groups by session", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "a", "s1");
    ct.record("gpt-4o-mini", 1000, 0, "a", "s2");
    expect(ct.report().sessions).toHaveLength(2);
  });

  it("reports zero cost for zero tokens", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 0, 0, "a", "s1");
    expect(ct.totalCost()).toBe(0);
  });

  it("clear resets", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "a", "s1");
    ct.clear();
    expect(ct.count()).toBe(0);
  });

  it("tracks budget and flags exceeded", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "a", "s1"); // ~$0.00015
    ct.setBudget(0.0001);
    const b = ct.budgetStatus();
    expect(b.spent).toBeGreaterThan(0);
    expect(b.exceeded).toBe(true);
    expect(b.remaining).toBe(0);
  });

  it("budget not exceeded when under", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "a", "s1");
    ct.setBudget(1);
    expect(ct.budgetStatus().exceeded).toBe(false);
    expect(ct.budgetStatus().remaining).toBeGreaterThan(0);
  });

  it("budget status without budget set is unlimited", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "a", "s1");
    const b = ct.budgetStatus();
    expect(b.limit).toBe(Infinity);
    expect(b.exceeded).toBe(false);
  });

  it("session cost accessor", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "a", "s1");
    ct.record("gpt-4o-mini", 1000, 0, "a", "s2");
    expect(ct.sessionCost("s1")).toBeGreaterThan(0);
    expect(ct.sessionCost("missing")).toBe(0);
  });

  it("clear resets budget", () => {
    const ct = new CostTracker();
    ct.record("gpt-4o-mini", 1000, 0, "a", "s1");
    ct.setBudget(0.0001);
    ct.clear();
    expect(ct.budgetStatus().spent).toBe(0);
    expect(ct.budgetStatus().limit).toBe(Infinity);
  });
});
