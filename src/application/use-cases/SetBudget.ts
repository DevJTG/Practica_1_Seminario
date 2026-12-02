// SetBudget.ts
import { Budget } from "../../domain/Budget.js";
import type { ExpenseRepository } from "../ports/ExpenseRepository.js";
import type { SetBudgetInput, SetBudgetOutput } from "../dto/dtos.js";

export class SetBudget {
  constructor(private repo: ExpenseRepository) {}
  execute(input: SetBudgetInput): SetBudgetOutput {
    const budget = Budget.create(input.category, input.amount);
    this.repo.saveBudget(budget);
    return { category: budget.category, amount: budget.amount };
  }
}