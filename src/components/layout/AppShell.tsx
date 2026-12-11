import { useMemo } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  CalendarCheck,
  LayoutDashboard,
  Landmark,
  MoreHorizontal,
  PieChart,
  Receipt,
  Settings,
  Tags,
  Target,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}
import { InstallPrompt } from "@/components/layout/InstallPrompt";
import { SyncBadge } from "@/components/layout/SyncBadge";
import { useData } from "@/contexts/DataContext";
import { billsSummary, monthBills } from "@/lib/bills";

const PRIMARY_NAV: NavItem[] = [
  { to: "/", label: "Início", icon: LayoutDashboard, end: true },
  { to: "/lancamentos", label: "Lançamentos", icon: Receipt },
  { to: "/contas-do-mes", label: "Contas", icon: CalendarCheck },
  { to: "/relatorios", label: "Relatórios", icon: PieChart },
];

const SECONDARY_NAV: NavItem[] = [
  { to: "/orcamento", label: "Orçamento", icon: Target },
  { to: "/categorias", label: "Categorias", icon: Tags },
  { to: "/contas", label: "Contas bancárias", icon: Landmark },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
];

export function AppShell() {
  const { loading, transactions, recurringTransactions } = useData();
  const alerts = useMemo(() => {
    const s = billsSummary(monthBills(recurringTransactions, transactions, new Date()), 0);
    return { overdue: s.overdueCount, soon: s.dueSoonCount };
  }, [recurringTransactions, transactions]);
  const alertCount = alerts.overdue + alerts.soon;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">Gastos</div>
        {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end ?? false}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
        <div style={{ marginTop: "auto", paddingTop: 16 }}>
          <SyncBadge />
        </div>
      </aside>

      <main className="app-main">
        <InstallPrompt />
        {alertCount > 0 && (
          <Link
            to="/contas-do-mes"
            className="card"
            style={{ display: "block", marginBottom: 12, borderColor: alerts.overdue ? "var(--color-danger)" : "var(--color-warning)", fontWeight: 600, fontSize: 14 }}
          >
            {alerts.overdue > 0 ? `${alerts.overdue} conta(s) atrasada(s)` : ""}
            {alerts.overdue > 0 && alerts.soon > 0 ? " · " : ""}
            {alerts.soon > 0 ? `${alerts.soon} vencendo em até 3 dias` : ""} — ver contas
          </Link>
        )}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="skeleton" style={{ height: 120 }} />
            <div className="skeleton" style={{ height: 220 }} />
            <div className="skeleton" style={{ height: 160 }} />
          </div>
        ) : (
          <Outlet />
        )}
      </main>

      <nav className="bottom-nav">
        {PRIMARY_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          >
            <item.icon size={20} />
            {item.label}
            {item.to === "/contas-do-mes" && alertCount > 0 && (
              <span style={{ position: "absolute", top: 4, right: "28%", background: "var(--color-danger)", color: "#fff", borderRadius: 999, fontSize: 10, fontWeight: 700, minWidth: 16, height: 16, display: "grid", placeItems: "center" }}>{alertCount}</span>
            )}
          </NavLink>
        ))}
        <NavLink to="/mais" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
          <MoreHorizontal size={20} />
          Mais
        </NavLink>
      </nav>
    </div>
  );
}
