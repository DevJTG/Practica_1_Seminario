import type {
  SetBudgetOutput, RegisterExpenseOutput, ListExpensesOutput, MonthlySummaryOutput,
} from "../../application/dto/dtos.ts";

export interface Presenter {
  budgetSet(o: SetBudgetOutput): string;
  expenseRegistered(o: RegisterExpenseOutput): string;
  expensesListed(o: ListExpensesOutput): string;
  summary(o: MonthlySummaryOutput): string;
  error(message: string): string;
}