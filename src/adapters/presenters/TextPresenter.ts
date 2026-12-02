import type { Presenter } from "./Presenter.ts";
import type {
  SetBudgetOutput, RegisterExpenseOutput, ListExpensesOutput, MonthlySummaryOutput,
} from "../../application/dto/dtos.ts";

const bs = (n: number | null) => (n === null ? "-" : `${n.toFixed(2)} Bs`);

export class TextPresenter implements Presenter {
  constructor(private author: string) {}
  private header = () => `=== Control de gastos personales - ${this.author} ===`;

  budgetSet(o: SetBudgetOutput): string {
    return `${this.header()}\nPresupuesto de ${o.category} definido en ${bs(o.amount)}.`;
  }
  expenseRegistered(o: RegisterExpenseOutput): string {
    const lines = [
      this.header(),
      `Gasto registrado: ${bs(o.amount)} en ${o.category} (${o.date}) - ${o.description}`,
      `Total del mes en ${o.category}: ${bs(o.monthTotal)} | Presupuesto: ${bs(o.budget)}`,
    ];
    if (o.alert) lines.push(`ALERTA: ${o.alert}`);
    return lines.join("\n");
  }
  expensesListed(o: ListExpensesOutput): string {
    if (o.length === 0) return `${this.header()}\nNo hay gastos para ese filtro.`;
    const rows = o.map((e) => `${e.date}  ${e.category.padEnd(12)} ${bs(e.amount).padStart(12)}  ${e.description}`);
    return [this.header(), ...rows].join("\n");
  }
  summary(o: MonthlySummaryOutput): string {
    const rows = o.categories.map(
      (c) =>
        `${c.category.padEnd(12)} gastado ${bs(c.spent).padStart(11)} | presupuesto ${bs(c.budget).padStart(11)} | restante ${bs(c.remaining).padStart(11)} | ${c.status}`,
    );
    return [`${this.header()}`, `Resumen de ${o.month}`, ...rows].join("\n");
  }
  error(message: string): string {
    return `${this.header()}\nERROR: ${message}`;
  }
}