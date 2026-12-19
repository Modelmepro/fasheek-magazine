export type PayScheduleName = "WEEKLY" | "BIWEEKLY" | "SEMIMONTHLY" | "MONTHLY" | "ON_DEMAND";

function utcDateOnly(value: Date): Date {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
}

function addUtcDays(value: Date, days: number): Date {
  const next = new Date(value.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function isoDay(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function daysBetween(start: Date, end: Date): number {
  return Math.round((utcDateOnly(end).getTime() - utcDateOnly(start).getTime()) / 86_400_000);
}

function lastDayOfUtcMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

export function currentDuePayPeriod(params: {
  paySchedule: PayScheduleName;
  startDate: Date;
  now?: Date;
}): { payPeriodKey: string; due: boolean } | null {
  const now = utcDateOnly(params.now ?? new Date());
  const start = utcDateOnly(params.startDate);
  if (now.getTime() < start.getTime() || params.paySchedule === "ON_DEMAND") {
    return null;
  }

  if (params.paySchedule === "WEEKLY" || params.paySchedule === "BIWEEKLY") {
    const interval = params.paySchedule === "WEEKLY" ? 7 : 14;
    const elapsed = daysBetween(start, now);
    const periodIndex = Math.floor(elapsed / interval);
    const payday = addUtcDays(start, periodIndex * interval);
    return {
      payPeriodKey: `${params.paySchedule}:${isoDay(payday)}`,
      due: payday.getTime() <= now.getTime(),
    };
  }

  if (params.paySchedule === "SEMIMONTHLY") {
    const paydayDay = now.getUTCDate() >= 15 ? 15 : 1;
    const payday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), paydayDay));
    if (payday.getTime() < start.getTime()) return null;
    return { payPeriodKey: `SEMIMONTHLY:${isoDay(payday)}`, due: true };
  }

  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const paydayDay = Math.min(start.getUTCDate(), lastDayOfUtcMonth(year, month));
  let payday = new Date(Date.UTC(year, month, paydayDay));
  if (payday.getTime() > now.getTime()) {
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const prevDay = Math.min(start.getUTCDate(), lastDayOfUtcMonth(prevYear, prevMonth));
    payday = new Date(Date.UTC(prevYear, prevMonth, prevDay));
  }
  if (payday.getTime() < start.getTime()) return null;
  return { payPeriodKey: `MONTHLY:${isoDay(payday)}`, due: true };
}

export function obligationPayPeriodKey(obligationId: string): string {
  return `obligation:${obligationId}`;
}
