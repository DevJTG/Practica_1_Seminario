import { openDatabase } from "./database.js";
import { SqliteExpenseRepository } from "../adapters/repositories/SqliteExpenseRepository.js";
import { InMemoryExpenseRepository } from "../adapters/repositories/InMemoryExpenseRepository.js";
import { SystemClock } from "../adapters/clocks/SystemClock.js";
import { TextPresenter } from "../adapters/presenters/TextPresenter.js";
import { JsonPresenter } from "../adapters/presenters/JsonPresenter.js";
import { CliController } from "../adapters/controllers/CliController.js";
import type { ExpenseRepository } from "../application/ports/ExpenseRepository.js";
import type { Presenter } from "../adapters/presenters/Presenter.js";
import { SetBudget } from "../application/use-cases/SetBudget.js";
import { RegisterExpense } from "../application/use-cases/RegisterExpense.js";
import { ListExpenses } from "../application/use-cases/ListExpenses.js";
import { GetMonthlySummary } from "../application/use-cases/GetMonthlySummary.js";

export function buildController(env: NodeJS.ProcessEnv): CliController {
  const author = env.AUTHOR_NAME ?? "TU NOMBRE COMPLETO";
  const repo: ExpenseRepository =
    env.REPOSITORY === "memory"
      ? new InMemoryExpenseRepository()
      : new SqliteExpenseRepository(openDatabase(env.DB_FILE ?? "data/expenses.db"));
  const presenter: Presenter = env.FORMAT === "json" ? new JsonPresenter(author) : new TextPresenter(author);
  const clock = new SystemClock();

  return new CliController(
    {
      setBudget: new SetBudget(repo),
      registerExpense: new RegisterExpense(repo, clock),
      listExpenses: new ListExpenses(repo),
      monthlySummary: new GetMonthlySummary(repo),
    },
    presenter,
  );
}