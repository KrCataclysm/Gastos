import { useEffect, useState } from "react";
import { Bell, LogOut, Moon, Sun } from "lucide-react";
import { disablePush, enablePush, getPushState, type PushState } from "@/lib/push";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/contexts/AuthContext";
import { ACCENT_PRESETS, FONT_OPTIONS, useTheme } from "@/contexts/ThemeContext";
import { useNavigate } from "react-router-dom";

export function SettingsPage() {
  const { theme, setMode, setAccentColor, setFontFamily, setRadius } = useTheme();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [push, setPush] = useState<PushState>("unsupported");
  const [pushBusy, setPushBusy] = useState(false);

  useEffect(() => {
    getPushState().then(setPush).catch(() => setPush("unsupported"));
  }, []);

  async function togglePush() {
    if (!user) return;
    setPushBusy(true);
    try {
      if (push === "on") await disablePush();
      else await enablePush(user.id);
      setPush(await getPushState());
      toast.show(push === "on" ? "Lembretes desativados" : "Lembretes ativados", "success");
    } catch (e) {
      toast.show(e instanceof Error ? e.message : "Não foi possível alterar os lembretes.", "error");
      setPush(await getPushState());
    } finally {
      setPushBusy(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="topbar">
        <div className="topbar__title">Configurações</div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Conta</h3>
        <div className="text-muted" style={{ fontSize: 14 }}>{user?.email}</div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Lembretes de contas</h3>
        <div className="text-muted" style={{ fontSize: 13, marginBottom: 12 }}>
          {push === "needs-install" && "No iPhone: toque em Compartilhar → Adicionar à Tela de Início, abra o app por lá e volte aqui."}
          {push === "denied" && "Notificações bloqueadas. Libere em Ajustes do iPhone → Notificações → Gastos."}
          {push === "unsupported" && "Este aparelho ou navegador não suporta notificações."}
          {(push === "off" || push === "on") && "Aviso todo dia às 8h das contas atrasadas ou que vencem em até 3 dias."}
        </div>
        {(push === "off" || push === "on") && (
          <button className={`btn btn--block${push === "on" ? "" : " btn--primary"}`} disabled={pushBusy} onClick={togglePush}>
            <Bell size={16} /> {push === "on" ? "Desativar lembretes" : "Ativar lembretes"}
          </button>
        )}
      </div>

      <div className="card">
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Aparência</h3>

        <div className="field" style={{ marginBottom: 16 }}>
          <label>Modo</label>
          <div style={{ display: "flex", gap: 8 }}>
            <button className={`chip${theme.mode === "dark" ? " chip--active" : ""}`} style={{ flex: 1, justifyContent: "center" }} onClick={() => setMode("dark")}>
              <Moon size={14} /> Escuro
            </button>
            <button className={`chip${theme.mode === "light" ? " chip--active" : ""}`} style={{ flex: 1, justifyContent: "center" }} onClick={() => setMode("light")}>
              <Sun size={14} /> Claro
            </button>
          </div>
        </div>

        <div className="field" style={{ marginBottom: 16 }}>
          <label>Cor de destaque</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {ACCENT_PRESETS.map((c) => (
              <button
                key={c}
                onClick={() => setAccentColor(c)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  background: c,
                  border: theme.accentColor === c ? "3px solid var(--color-text)" : "2px solid transparent",
                  cursor: "pointer",
                }}
                aria-label={c}
              />
            ))}
          </div>
        </div>

        <div className="field" style={{ marginBottom: 16 }}>
          <label>Fonte</label>
          <select className="select" value={theme.fontFamily} onChange={(e) => setFontFamily(e.target.value as typeof theme.fontFamily)}>
            {FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Arredondamento das bordas ({theme.radius}px)</label>
          <input
            type="range"
            min={4}
            max={28}
            value={theme.radius}
            onChange={(e) => setRadius(Number(e.target.value))}
          />
        </div>
      </div>

      <button className="btn btn--danger btn--block" onClick={handleSignOut}>
        <LogOut size={16} /> Sair da conta
      </button>
    </div>
  );
}
