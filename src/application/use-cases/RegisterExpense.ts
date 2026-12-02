// RegisterExpense.ts
import { Expense } from "../../domain/Expense.js";
import { evaluateStatus } from "../../domain/BudgetPolicy.js";
import type { ExpenseRepository } from "../ports/ExpenseRepository.js";
import type { Clock } from "../ports/Clock.js";
import type { RegisterExpenseInput, RegisterExpenseOutput } from "../dto/dtos.js";

export class RegisterExpense {
  constructor(
    private repo: ExpenseRepository,
    private clock: Clock,
  ) {}

  execute(input: RegisterExpenseInput): RegisterExpenseOutput {
    const expense = Expense.create(input.amount, input.category, input.date, input.description, this.clock.today());
    this.repo.addExpense(expense);

    const monthTotal = this.repo
      .findExpenses(expense.month, expense.category)
      .reduce((sum, e) => sum + e.amount, 0);
    const budget = this.repo.findBudget(expense.category)?.amount;
    const status = evaluateStatus(monthTotal, budget);

    return {
      ...input,
      monthTotal,
      budget: budget ?? null,
      alert: status === "EXCEDIDO" || status === "CERCA DEL LÍMITE" ? status : null,
    };
  }
}