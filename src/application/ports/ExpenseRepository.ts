import type { Expense } from "../../domain/Expense.ts";
import type { Budget } from "../../domain/Budget.ts";

export interface ExpenseRepository {
  addExpense(expense: Expense): void;
  findExpenses(month: string, category?: string): Expense[];
  saveBudget(budget: Budget): void;
  findBudget(category: string): Budget | undefined;
}