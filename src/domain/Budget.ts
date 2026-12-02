import { isCategory, BusinessRules, type Category } from "./BusinessRules.js";
import { InvalidBudgetError, InvalidCategoryError } from "./errors.js";

export class Budget {
  constructor(
    readonly category: Category,
    readonly amount: number,
  ) {}

  static create(category: string, amount: number): Budget {
    if (!isCategory(category))
      throw new InvalidCategoryError(
        `Category "${category}" does not exist. Valid ones: ${BusinessRules.CATEGORIES.join(", ")}.`,
      );
    if (!Number.isFinite(amount) || amount <= 0)
      throw new InvalidBudgetError("The budget must be greater than 0 Bs.");
    return new Budget(category, amount);
  }
}