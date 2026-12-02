import type { Presenter } from "./Presenter.ts";

export class JsonPresenter implements Presenter {
  constructor(private author: string) {}
  private out = (type: string, data: unknown) => JSON.stringify({ author: this.author, type, data }, null, 2);

  budgetSet = (o: unknown) => this.out("budget", o);
  expenseRegistered = (o: unknown) => this.out("expense", o);
  expensesListed = (o: unknown) => this.out("expenses", o);
  summary = (o: unknown) => this.out("summary", o);
  error = (message: string) => JSON.stringify({ author: this.author, error: message }, null, 2);
}