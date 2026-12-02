import type { BudgetStatus } from "../../domain/BudgetPolicy.js";

export interface SetBudgetInput { category: string; amount: number }
export interface SetBudgetOutput { category: string; amount: number }

export interface RegisterExpenseInput { amount: number; category: string; date: string; description: string }
export interface RegisterExpenseOutput {
  amount: number; category: string; date: string; description: string;
  monthTotal: number; budget: number | null;
  alert: "EXCEDIDO" | "CERCA DEL LÍMITE" | null;
}

export interface ListExpensesInput { month: string; category?: string }
export interface ExpenseDto { amount: number; category: string; date: string; description: string }
export type ListExpensesOutput = ExpenseDto[];

export interface MonthlySummaryInput { month: string }
export interface CategorySummary {
  category: string; spent: number; budget: number | null; remaining: number | null; status: BudgetStatus;
}
export interface MonthlySummaryOutput { month: string; categories: CategorySummary[] }