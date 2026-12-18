import { BLOCK_DURATION_MINUTES, calculateDurationMinutes } from './dateTime';

export interface SessionPriceQuote {
  durationMinutes: number;
  blockCount: number;
  ratePer30Min: number;
  sessionTotal: number;
}

export function calculateSessionQuote(
  startTime: string,
  endTime: string,
  ratePer30Min: number
): SessionPriceQuote {
  const durationMinutes = Math.max(0, calculateDurationMinutes(startTime, endTime));
  const blockCount = durationMinutes > 0 ? Math.floor(durationMinutes / BLOCK_DURATION_MINUTES) : 0;
  const safeRate = Math.max(0, Number(ratePer30Min) || 0);
  const sessionTotal = blockCount * safeRate;

  return {
    durationMinutes,
    blockCount,
    ratePer30Min: safeRate,
    sessionTotal,
  };
}

export function calculateBookingTotal(sessionTotals: number[]): number {
  return sessionTotals.reduce((acc, value) => acc + (Number(value) || 0), 0);
}

export function formatCurrency(amount: number, currencySymbol: string = '₹'): string {
  const rounded = Math.round(Number(amount) || 0);
  return `${currencySymbol}${rounded.toLocaleString('en-IN')}`;
}
