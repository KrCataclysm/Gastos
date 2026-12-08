import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { pendingMessage } from "@/lib/queue";

/** "Sair da conta": envia o que estiver pendente antes e avisa se algo não pôde ser enviado. */
export function SignOutButton() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<number | null>(null);

  async function leave(force: boolean) {
    setBusy(true);
    try {
      const r = await signOut({ force });
      if (r.signedOut) navigate("/login", { replace: true });
      else setPending(r.pending);
    } finally {
      setBusy(false);
    }
  }

  if (pending !== null) {
    return (
      <div className="danger-zone" role="alert">
        <p>{pendingMessage(pending)}</p>
        <div className="danger-zone__actions">
          <button className="btn btn--secondary" disabled={busy} onClick={() => setPending(null)}>Cancelar</button>
          <button className="btn btn--danger-solid" disabled={busy} onClick={() => void leave(true)}>
            <LogOut size={16} /> {busy ? "Saindo…" : "Sair mesmo assim"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <button className="btn btn--danger btn--block" disabled={busy} onClick={() => void leave(false)}>
      <LogOut size={16} /> {busy ? "Enviando e saindo…" : "Sair da conta"}
    </button>
  );
}
