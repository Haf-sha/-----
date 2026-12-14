/** مفتاح تاريخ محلي بصيغة YYYY-MM-DD (وليس UTC). */
export function localDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** نسخة من التاريخ مع إزاحة عدد أيام محلية. */
export function shiftLocalDate(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}
