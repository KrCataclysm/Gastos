import { describe, expect, it } from "vitest";
import { billsSummary, monthBills } from "@/lib/bills";
import type { RecurringTransaction, Transaction } from "@/types";

const base = { user_id: "u", profile_id: "p", created_at: "", updated_at: "", deleted_at: null };
function rec(over: Partial<RecurringTransaction>): RecurringTransaction {
  return {
    ...base, id: "r1", account_id: "a1", category_id: null, type: "expense", amount: 100,
    description: "Aluguel", frequency: "monthly", interval_count: 1, day_of_month: 10,
    start_date: "2026-01-10", end_date: null, next_run_date: "2026-12-10", auto_post: false, active: true, ...over,
  };
}
function tx(over: Partial<Transaction>): Transaction {
  return {
    ...base, id: "t1", account_id: "a1", category_id: null, transfer_account_id: null, recurring_id: "r1",
    type: "expense", amount: 100, description: "Aluguel", notes: null, date: "2026-12-05", status: "cleared", ...over,
  };
}
const today = new Date(2026, 11, 11);

describe("monthBills", () => {
  it("marca atrasada quando o vencimento já passou", () => {
    const [b] = monthBills([rec({ next_run_date: "2026-12-10" })], [], today);
    expect(b.status).toBe("overdue");
  });
  it("marca vence em breve em até 3 dias", () => {
    const [b] = monthBills([rec({ next_run_date: "2026-12-14" })], [], today);
    expect(b.status).toBe("due_soon");
  });
  it("marca pendente além de 3 dias e ignora vencimentos de outros meses", () => {
    const bills = monthBills([rec({ next_run_date: "2026-12-20" }), rec({ id: "r2", next_run_date: "2027-01-05" })], [], today);
    expect(bills).toHaveLength(1);
    expect(bills[0].status).toBe("pending");
  });
  it("lista como paga a transação do mês ligada à fixa", () => {
    const bills = monthBills([rec({ next_run_date: "2027-01-10" })], [tx({})], today);
    expect(bills).toHaveLength(1);
    expect(bills[0].status).toBe("paid");
  });
  it("mantém atrasada de mês anterior", () => {
    const [b] = monthBills([rec({ next_run_date: "2026-11-10" })], [], today);
    expect(b.status).toBe("overdue");
  });
  it("ignora fixa inativa", () => {
    expect(monthBills([rec({ active: false })], [], today)).toHaveLength(0);
  });
});

describe("billsSummary", () => {
  it("calcula sobra = saldo + renda pendente - fixas pendentes", () => {
    const bills = monthBills(
      [rec({ next_run_date: "2026-12-20", amount: 300 }), rec({ id: "r2", type: "income", amount: 1000, next_run_date: "2026-12-25" })],
      [],
      today,
    );
    const s = billsSummary(bills, 500);
    expect(s.pendingExpense).toBe(300);
    expect(s.pendingIncome).toBe(1000);
    expect(s.remaining).toBe(1200);
  });
});
