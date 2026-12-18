import { pad2 } from './dateTime';

export function generateUniqueBookingId(existingIds: string[], now: Date = new Date()): string {
  const existingSet = new Set(existingIds);
  const datePart = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const candidate = `GC-${datePart}-${rand}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }

  return `GC-${datePart}-${Date.now().toString().slice(-6)}`;
}

export function generateRecordId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}
