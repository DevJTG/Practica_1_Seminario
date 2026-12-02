import type { Clock } from "../../application/ports/Clock.js";

export class FixedClock implements Clock {
  constructor(private date: string) {}
  today(): string {
    return this.date;
  }
}