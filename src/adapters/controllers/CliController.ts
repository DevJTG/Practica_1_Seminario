import { DomainError } from "../../domain/errors.js";
import type { Presenter } from "../presenters/Presenter.ts";
import type { SetBudget } from "../../application/use-cases/SetBudget.ts";
import type { RegisterExpense } from "../../application/use-cases/RegisterExpense.ts";
import type { ListExpenses } from "../../application/use-cases/ListExpenses.ts";
import type { GetMonthlySummary } from "../../application/use-cases/GetMonthlySummary.ts";

export const USAGE = [
  "Comandos:",
  "  budget <categoria> <monto>",
  "  add <monto> <categoria> <AAAA-MM-DD> <descripcion...>",
  "  list <AAAA-MM> [categoria]",
  "  summary <AAAA-MM>",
].join("\n");

interface UseCases {
  setBudget: SetBudget;
  registerExpense: RegisterExpense;
  listExpenses: ListExpenses;
  monthlySummary: GetMonthlySummary;
}

export class CliController {
  constructor(
    private uc: UseCases,
    private presenter: Presenter,
  ) {}

  handle(args: string[]): string {
    const [cmd, ...rest] = args;
    const isMonth = (m?: string) => !!m && /^\d{4}-\d{2}$/.test(m);
    try {
      switch (cmd) {
        case "budget":
          return this.presenter.budgetSet(
            this.uc.setBudget.execute({ category: rest[0] ?? "", amount: Number(rest[1]) }),
          );
        case "add":
          return this.presenter.expenseRegistered(
            this.uc.registerExpense.execute({
              amount: Number(rest[0]),
              category: rest[1] ?? "",
              date: rest[2] ?? "",
              description: rest.slice(3).join(" "),
            }),
          );
        case "list":
          if (!isMonth(rest[0])) return this.presenter.error("Usa el mes con formato AAAA-MM.");
          return this.presenter.expensesListed(
            this.uc.listExpenses.execute({ month: rest[0]!, category: rest[1] }),
          );
        case "summary":
          if (!isMonth(rest[0])) return this.presenter.error("Usa el mes con formato AAAA-MM.");
          return this.presenter.summary(this.uc.monthlySummary.execute({ month: rest[0]! }));
        default:
          return this.presenter.error(USAGE);
      }
    } catch (e) {
      if (e instanceof DomainError) return this.presenter.error(e.message);
      throw e;
    }
  }
}