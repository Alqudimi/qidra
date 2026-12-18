/** أدوات اختبار مشتركة — ساعة ثابتة ومولد معرفات متسلسل لنتائج حتمية. */
import type { Clock, IdGenerator } from '../application/ports';

export class FixedClock implements Clock {
  constructor(private fixed: Date) {}

  now(): Date {
    return new Date(this.fixed);
  }

  advanceMinutes(minutes: number): void {
    this.fixed = new Date(this.fixed.getTime() + minutes * 60_000);
  }
}

export class SeqIdGenerator implements IdGenerator {
  private counter = 0;

  next(): string {
    this.counter += 1;
    return `id-${this.counter}`;
  }
}
