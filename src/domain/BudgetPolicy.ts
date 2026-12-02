import { BusinessRules } from "./BusinessRules.js";

export type BudgetStatus = "OK" | "CERCA DEL LÍMITE" | "EXCEDIDO" | "SIN PRESUPUESTO";

export function evaluateStatus(spent: number, budget: number | undefined): BudgetStatus {
  if (budget === undefined) return "SIN PRESUPUESTO";
  if (spent > budget) return "EXCEDIDO";
  if (spent * 100 >= BusinessRules.ALERT_THRESHOLD_PERCENT * budget) return "CERCA DEL LÍMITE";
  return "OK";
}