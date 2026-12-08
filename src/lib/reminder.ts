/** Lembrete diário dentro do app (sem Notification nem push): aparece no Início enquanto não houver lançamento de hoje. */

/** Dia "de hoje" para o lembrete: sempre o de Brasília, não o UTC (às 21h em Brasília já é amanhã em UTC). */
export const REMINDER_TZ = "America/Sao_Paulo";

/** Data AAAA-MM-DD em Brasília para o instante informado (independe do fuso do aparelho/servidor). */
export function dateInZone(now: Date, timeZone: string = REMINDER_TZ): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function hasEntryOn(transactions: readonly { date: string; deleted_at?: string | null }[], isoDate: string): boolean {
  return transactions.some((t) => t.date === isoDate && !t.deleted_at);
}

export function shouldShowReminder(
  transactions: readonly { date: string; deleted_at?: string | null }[],
  today: string,
  dismissedOn: string | null,
): boolean {
  return dismissedOn !== today && !hasEntryOn(transactions, today);
}

const KEY = "gastos:reminder-dismissed";

/** Dia (AAAA-MM-DD) em que a pessoa dispensou o cartão. Fica só neste aparelho. */
export function getReminderDismissedOn(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function dismissReminderFor(isoDate: string): void {
  try {
    localStorage.setItem(KEY, isoDate);
  } catch {
    /* sem armazenamento: ignora */
  }
}
