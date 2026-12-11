import { useMemo, useState } from "react";
import { AlertTriangle, CalendarCheck, CheckCircle2, Clock } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/ui/EmptyState";
import { billsSummary, monthBills, type Bill, type BillStatus } from "@/lib/bills";
import { advanceRecurringDate, parseDate, totalNetWorth } from "@/lib/calc";
import { formatCurrency, formatDate, monthLabel, toDateOnlyISO, todayISO } from "@/lib/format";

const STATUS_LABEL: Record<BillStatus, string> = {
  overdue: "Atrasada",
  due_soon: "Vence em breve",
  pending: "Pendente",
  paid: "Paga",
};
const STATUS_COLOR: Record<BillStatus, string> = {
  overdue: "var(--color-danger, #ef4444)",
  due_soon: "var(--color-warning, #f59e0b)",
  pending: "var(--color-text-muted, #94a3b8)",
  paid: "var(--color-success, #22c55e)",
};

export function BillsPage() {
  const { accounts, transactions, recurringTransactions, saveTransaction, saveRecurring } = useData();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const now = new Date();

  const bills = useMemo(() => monthBills(recurringTransactions, transactions, new Date()), [recurringTransactions, transactions]);
  const balance = useMemo(() => totalNetWorth(accounts, transactions), [accounts, transactions]);
  const s = billsSummary(bills, balance);
  const expenses = bills.filter((b) => b.type === "expense");
  const incomes = bills.filter((b) => b.type === "income");

  async function pay(bill: Bill) {
    const r = recurringTransactions.find((x) => x.id === bill.recurringId);
    if (!r) return;
    setBusy(bill.key);
    try {
      await saveTransaction({
        account_id: bill.accountId,
        category_id: bill.categoryId,
        type: bill.type,
        amount: bill.amount,
        description: bill.description,
        date: todayISO(),
        status: "cleared",
        recurring_id: bill.recurringId,
      });
      await saveRecurring({
        id: r.id,
        next_run_date: toDateOnlyISO(advanceRecurringDate(parseDate(bill.dueDate), r)),
      });
      toast.show(bill.type === "expense" ? "Conta marcada como paga" : "Entrada registrada", "success");
    } catch {
      toast.show("Não foi possível salvar. Tente de novo.", "error");
    } finally {
      setBusy(null);
    }
  }

  function Row({ bill }: { bill: Bill }) {
    const paid = bill.status === "paid";
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--color-border)" }}>
        <div style={{ color: STATUS_COLOR[bill.status] }}>
          {paid ? <CheckCircle2 size={20} /> : bill.status === "pending" ? <Clock size={20} /> : <AlertTriangle size={20} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, textDecoration: paid ? "line-through" : "none", opacity: paid ? 0.6 : 1 }}>{bill.description}</div>
          <div className="text-muted" style={{ fontSize: 12 }}>
            {paid ? "Paga em " : "Vence "}{formatDate(bill.dueDate)} · <span style={{ color: STATUS_COLOR[bill.status] }}>{STATUS_LABEL[bill.status]}</span>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontWeight: 700 }}>{formatCurrency(bill.amount)}</div>
          {!paid && (
            <button className="btn btn--primary" style={{ marginTop: 4, padding: "4px 12px", fontSize: 12 }} disabled={busy === bill.key} onClick={() => pay(bill)}>
              {bill.type === "expense" ? "Pagar" : "Recebi"}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="topbar">
        <div className="topbar__title">Contas de {monthLabel(now.getFullYear(), now.getMonth() + 1)}</div>
      </div>

      <div className="card">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Stat label="Saldo atual" value={balance} />
          <Stat label="A receber" value={s.pendingIncome} />
          <Stat label="Fixas pendentes" value={s.pendingExpense} />
          <Stat label="Sobra no mês" value={s.remaining} strong negative={s.remaining < 0} />
        </div>
        {s.overdueCount > 0 && (
          <div style={{ marginTop: 12, color: STATUS_COLOR.overdue, fontSize: 13, fontWeight: 600 }}>
            {s.overdueCount} conta{s.overdueCount > 1 ? "s" : ""} atrasada{s.overdueCount > 1 ? "s" : ""}
          </div>
        )}
      </div>

      {bills.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="Nenhuma conta fixa" description="Cadastre aluguel, internet e outras fixas em Lançamentos → Recorrentes." />
      ) : (
        <>
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Despesas fixas</h3>
            {expenses.length === 0 ? <div className="text-muted" style={{ fontSize: 13 }}>Nenhuma.</div> : expenses.map((b) => <Row key={b.key} bill={b} />)}
          </div>
          {incomes.length > 0 && (
            <div className="card">
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>Entradas previstas</h3>
              {incomes.map((b) => <Row key={b.key} bill={b} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Stat({ label, value, strong, negative }: { label: string; value: number; strong?: boolean; negative?: boolean }) {
  return (
    <div>
      <div className="text-muted" style={{ fontSize: 12 }}>{label}</div>
      <div style={{ fontSize: strong ? 20 : 16, fontWeight: 700, color: negative ? STATUS_COLOR.overdue : undefined }}>{formatCurrency(value)}</div>
    </div>
  );
}
