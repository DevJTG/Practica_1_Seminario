import type { ExpenseRepository } from "../../application/ports/ExpenseRepository.js";
import type { Expense } from "../../domain/Expense.js";
import type { Budget } from "../../domain/Budget.js";

export class InMemoryExpenseRepository implements ExpenseRepository {
  private expenses: Expense[] = [];
  private budgets = new Map<string, Budget>();

  addExpense(expense: Expense): void {
    this.expenses.push(expense);
  }
  findExpenses(month: string, category?: string): Expense[] {
    return this.expenses.filter((e) => e.month === month && (!category || e.category === category));
  }
  saveBudget(budget: Budget): void {
    this.budgets.set(budget.category, budget);
  }
  findBudget(category: string): Budget | undefined {
    return this.budgets.get(category);
  }
}