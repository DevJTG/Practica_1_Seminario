import { describe, it, expect } from "vitest";
import { BusinessRules } from "../src/domain/BusinessRules.js";
import { InMemoryExpenseRepository } from "../src/adapters/repositories/InMemoryExpenseRepository.js";
import { FixedClock } from "../src/adapters/clocks/FixedClock.js";
import { SetBudget } from "../src/application/use-cases/SetBudget.js";
import { RegisterExpense } from "../src/application/use-cases/RegisterExpense.js";
import { ListExpenses } from "../src/application/use-cases/ListExpenses.js";
import { GetMonthlySummary } from "../src/application/use-cases/GetMonthlySummary.js";
import {
  FutureDateError,
  InvalidAmountError,
  InvalidBudgetError,
  InvalidCategoryError,
} from "../src/domain/errors.js";

const TODAY = "2026-12-01";
const MAX = BusinessRules.MAX_EXPENSE_AMOUNT;
const THRESHOLD = BusinessRules.ALERT_THRESHOLD_PERCENT;
const [CAT, CAT2] = BusinessRules.CATEGORIES;
const MONTH = TODAY.slice(0, 7);

function setup() {
  const repo = new InMemoryExpenseRepository();
  const clock = new FixedClock(TODAY);
  return {
    setBudget: new SetBudget(repo),
    register: new RegisterExpense(repo, clock),
    list: new ListExpenses(repo),
    summary: new GetMonthlySummary(repo),
  };
}
const expense = (amount: number, category: string = CAT, date = TODAY) => ({
  amount,
  category,
  date,
  description: "test",
});

describe("Rule 1: amount", () => {
  it("rejects zero and negative amounts", () => {
    const { register } = setup();
    expect(() => register.execute(expense(0))).toThrow(InvalidAmountError);
    expect(() => register.execute(expense(-5))).toThrow(InvalidAmountError);
  });
  it("rejects an amount above the maximum per expense", () => {
    const { register } = setup();
    expect(() => register.execute(expense(MAX + 1))).toThrow(InvalidAmountError);
  });
  it("accepts an amount equal to the maximum", () => {
    const { register } = setup();
    expect(register.execute(expense(MAX)).amount).toBe(MAX);
  });
});

describe("Rule 2: category", () => {
  it("rejects an unknown category", () => {
    const { register } = setup();
    expect(() => register.execute(expense(10, "Inexistente"))).toThrow(InvalidCategoryError);
  });
});

describe("Rule 3: date", () => {
  it("rejects a future date", () => {
    const { register } = setup();
    expect(() => register.execute(expense(10, CAT, "2026-12-02"))).toThrow(FutureDateError);
  });
  it("accepts today", () => {
    const { register } = setup();
    expect(register.execute(expense(10)).date).toBe(TODAY);
  });
});

describe("Rule 4: budget alerts", () => {
  it("gives no alert when the category has no budget", () => {
    const { register } = setup();
    const r = register.execute(expense(MAX));
    expect(r.alert).toBeNull();
    expect(r.budget).toBeNull();
  });
  it("alerts CERCA DEL LÍMITE when reaching the threshold", () => {
    const { register, setBudget } = setup();
    setBudget.execute({ category: CAT, amount: Math.floor((MAX * 100) / THRESHOLD) });
    expect(register.execute(expense(MAX)).alert).toBe("CERCA DEL LÍMITE");
  });
  it("alerts EXCEDIDO when exceeding the budget, and still saves the expense", () => {
    const { register, setBudget, list } = setup();
    setBudget.execute({ category: CAT, amount: MAX - 1 });
    expect(register.execute(expense(MAX)).alert).toBe("EXCEDIDO");
    expect(list.execute({ month: MONTH })).toHaveLength(1);
  });
  it("gives no alert below the threshold", () => {
    const { register, setBudget } = setup();
    setBudget.execute({ category: CAT, amount: MAX * 10 });
    expect(register.execute(expense(MAX)).alert).toBeNull();
  });
  it("accumulates per category and month only", () => {
    const { register } = setup();
    register.execute(expense(MAX, CAT, "2026-11-15"));
    register.execute(expense(MAX, CAT2));
    register.execute(expense(MAX));
    const r = register.execute(expense(MAX));
    expect(r.monthTotal).toBe(MAX * 2);
  });
});

describe("Budgets, listing and summary", () => {
  it("rejects a budget that is not greater than zero", () => {
    const { setBudget } = setup();
    expect(() => setBudget.execute({ category: CAT, amount: 0 })).toThrow(InvalidBudgetError);
  });
  it("filters the listing by category", () => {
    const { register, list } = setup();
    register.execute(expense(10, CAT));
    register.execute(expense(20, CAT2));
    expect(list.execute({ month: MONTH, category: CAT })).toHaveLength(1);
    expect(list.execute({ month: MONTH })).toHaveLength(2);
  });
  it("builds the monthly summary with remaining and status", () => {
    const { register, setBudget, summary } = setup();
    setBudget.execute({ category: CAT, amount: MAX * 10 });
    setBudget.execute({ category: CAT, amount: MAX * 10 + 1 }); // budgets can be modified
    register.execute(expense(MAX));
    const s = summary.execute({ month: MONTH }).categories;
    const a = s.find((c) => c.category === CAT)!;
    expect(a).toMatchObject({ spent: MAX, budget: MAX * 10 + 1, remaining: MAX * 9 + 1, status: "OK" });
    expect(s.find((c) => c.category === CAT2)!.status).toBe("SIN PRESUPUESTO");
  });
});