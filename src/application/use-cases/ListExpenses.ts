// ListExpenses.ts
import { isCategory } from "../../domain/BusinessRules.js";
import { InvalidCategoryError } from "../../domain/errors.js";
import type { ExpenseRepository } from "../ports/ExpenseRepository.js";
import type { ListExpensesInput, ListExpensesOutput } from "../dto/dtos.js";

export class ListExpenses {
  constructor(private repo: ExpenseRepository) {}
  execute(input: ListExpensesInput): ListExpensesOutput {
    if (input.category && !isCategory(input.category))
      throw new InvalidCategoryError(`Category "${input.category}" does not exist.`);
    return this.repo
      .findExpenses(input.month, input.category)
      .map((e) => ({ amount: e.amount, category: e.category, date: e.date, description: e.description }));
  }
}