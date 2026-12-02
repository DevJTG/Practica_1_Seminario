// GetMonthlySummary.ts
import { BusinessRules } from "../../domain/BusinessRules.js";
import { evaluateStatus } from "../../domain/BudgetPolicy.js";
import type { ExpenseRepository } from "../ports/ExpenseRepository.js";
import type { MonthlySummaryInput, MonthlySummaryOutput } from "../dto/dtos.js";

export class GetMonthlySummary {
  constructor(private repo: ExpenseRepository) {}
  execute(input: MonthlySummaryInput): MonthlySummaryOutput {
    const categories = BusinessRules.CATEGORIES.map((category) => {
      const spent = this.repo.findExpenses(input.month, category).reduce((s, e) => s + e.amount, 0);
      const budget = this.repo.findBudget(category)?.amount;
      return {
        category,
        spent,
        budget: budget ?? null,
        remaining: budget === undefined ? null : budget - spent,
        status: evaluateStatus(spent, budget),
      };
    });
    return { month: input.month, categories };
  }
}