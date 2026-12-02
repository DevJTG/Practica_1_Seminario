import { describe, it, expect } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openDatabase } from "../src/infrastructure/database.js";
import { SqliteExpenseRepository } from "../src/adapters/repositories/SqliteExpenseRepository.js";
import { Expense } from "../src/domain/Expense.js";
import { Budget } from "../src/domain/Budget.js";
import { BusinessRules } from "../src/domain/BusinessRules.js";

const CAT = BusinessRules.CATEGORIES[0];

describe("SqliteExpenseRepository (integration)", () => {
  it("keeps expenses and budgets after closing and reopening the database", () => {
    const dir = mkdtempSync(join(tmpdir(), "expenses-"));
    const file = join(dir, "test.db");
    try {
      const db1 = openDatabase(file);
      const repo1 = new SqliteExpenseRepository(db1);
      repo1.saveBudget(new Budget(CAT, 500));
      repo1.saveBudget(new Budget(CAT, 600)); // update
      repo1.addExpense(new Expense(50, CAT, "2026-12-01", "lunch"));
      db1.close();

      const db2 = openDatabase(file);
      const repo2 = new SqliteExpenseRepository(db2);
      expect(repo2.findBudget(CAT)?.amount).toBe(600);
      expect(repo2.findExpenses("2026-12", CAT)).toHaveLength(1);
      expect(repo2.findExpenses("2026-11")).toHaveLength(0);
      db2.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});