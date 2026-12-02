import { BusinessRules, isCategory, type Category } from "./BusinessRules.js";
import {
  FutureDateError,
  InvalidAmountError,
  InvalidCategoryError,
  InvalidDateError,
} from "./errors.js";
export class Expense {
  constructor(
    readonly amount: number,
    readonly category: Category,
    readonly date: string, // YYYY-MM-DD
    readonly description: string,
  ) {}

  get month(): string {
    return this.date.slice(0, 7);
  }

  static create(amount: number, category: string, date: string, description: string, today: string): Expense {
    const max = BusinessRules.MAX_EXPENSE_AMOUNT;
    if (!Number.isFinite(amount) || amount <= 0 || amount > max)
      throw new InvalidAmountError(`The amount must be greater than 0 and at most ${max} Bs.`);
    if (!isCategory(category))
      throw new InvalidCategoryError(
        `Category "${category}" does not exist. Valid ones: ${BusinessRules.CATEGORIES.join(", ")}.`,
      );
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))
      throw new InvalidDateError("The date must have the format YYYY-MM-DD.");
    if (date > today) throw new FutureDateError("The expense date cannot be in the future.");
    return new Expense(amount, category, date, description);
  }
}