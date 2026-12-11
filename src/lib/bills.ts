import { addDays, endOfMonth, isAfter, isBefore, startOfMonth } from "date-fns";
import { expandOccurrences, parseDate } from "@/lib/calc";
import { toDateOnlyISO } from "@/lib/format";
import type { RecurringTransaction, Transaction } from "@/types";

export type BillStatus = "overdue" | "due_soon" | "pending" | "paid";

export interface Bill {
  key: string;
  recurringId: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  accountId: string;
  categoryId: string | null;
  dueDate: string;
  status: BillStatus;
}

export const DUE_SOON_DAYS = 3;

export function monthBills(
  recurring: RecurringTransaction[],
  transactions: Transaction[],
  today: Date = new Date(),
): Bill[] {
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const soonLimit = addDays(today, DUE_SOON_DAYS);
  const bills: Bill[] = [];

  for (const r of recurring) {
    if (!r.active || r.deleted_at) continue;
    const common = {
      recurringId: r.id,
      description: r.description,
      amount: r.amount,
      type: r.type,
      accountId: r.account_id,
      categoryId: r.category_id,
    };
    for (const occ of expandOccurrences(r, parseDate(r.next_run_date), monthEnd)) {
      const due = toDateOnlyISO(occ);
      const dueDay = parseDate(due);
      const status: BillStatus = isBefore(dueDay, parseDate(toDateOnlyISO(today)))
        ? "overdue"
        : !isAfter(dueDay, soonLimit)
          ? "due_soon"
          : "pending";
      bills.push({ ...common, key: `${r.id}:${due}`, dueDate: due, status });
    }
    for (const t of transactions) {
      if (t.recurring_id !== r.id || t.deleted_at || t.status !== "cleared") continue;
      const d = parseDate(t.date);
      if (isBefore(d, monthStart) || isAfter(d, monthEnd)) continue;
      bills.push({ ...common, key: `paid:${t.id}`, amount: t.amount, dueDate: t.date, status: "paid" });
    }
  }
  return bills.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export interface BillsSummary {
  pendingExpense: number;
  pendingIncome: number;
  paidExpense: number;
  overdueCount: number;
  dueSoonCount: number;
  remaining: number;
}

export function billsSummary(bills: Bill[], balance: number): BillsSummary {
  let pendingExpense = 0, pendingIncome = 0, paidExpense = 0, overdueCount = 0, dueSoonCount = 0;
  for (const b of bills) {
    if (b.status === "paid") {
      if (b.type === "expense") paidExpense += b.amount;
      continue;
    }
    if (b.type === "expense") pendingExpense += b.amount;
    else pendingIncome += b.amount;
    if (b.type === "expense" && b.status === "overdue") overdueCount++;
    if (b.type === "expense" && b.status === "due_soon") dueSoonCount++;
  }
  return { pendingExpense, pendingIncome, paidExpense, overdueCount, dueSoonCount, remaining: balance + pendingIncome - pendingExpense };
}
