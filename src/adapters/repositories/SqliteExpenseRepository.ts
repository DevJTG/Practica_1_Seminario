import type { DatabaseSync } from "node:sqlite";
import type { ExpenseRepository } from "../../application/ports/ExpenseRepository.js";
import { Expense } from "../../domain/Expense.js";
import { Budget } from "../../domain/Budget.js";
import type { Category } from "../../domain/BusinessRules.js";

interface ExpenseRow {
  amount: number;
  category: string;
  date: string;
  description: string;
}
interface BudgetRow {
  category: string;
  amount: number;
}

export class SqliteExpenseRepository implements ExpenseRepository {
  constructor(private db: DatabaseSync) {}

  addExpense(e: Expense): void {
    this.db
      .prepare("INSERT INTO expenses (amount, category, date, description) VALUES (?, ?, ?, ?)")
      .run(e.amount, e.category, e.date, e.description);
  }

  findExpenses(month: string, category?: string): Expense[] {
    const base =
      "SELECT amount, category, date, description FROM expenses WHERE substr(date, 1, 7) = ?";
    const rows = (
      category
        ? this.db.prepare(`${base} AND category = ? ORDER BY date, id`).all(month, category)
        : this.db.prepare(`${base} ORDER BY date, id`).all(month)
    ) as unknown as ExpenseRow[];
    return rows.map((r) => new Expense(r.amount, r.category as Category, r.date, r.description));
  }

  saveBudget(b: Budget): void {
    this.db
      .prepare(
        "INSERT INTO budgets (category, amount) VALUES (?, ?) ON CONFLICT(category) DO UPDATE SET amount = excluded.amount",
      )
      .run(b.category, b.amount);
  }

  findBudget(category: string): Budget | undefined {
    const row = this.db
      .prepare("SELECT category, amount FROM budgets WHERE category = ?")
      .get(category) as unknown as BudgetRow | undefined;
    return row ? new Budget(row.category as Category, row.amount) : undefined;
  }
}