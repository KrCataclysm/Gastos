/** Progresso da trilha, guardado só neste aparelho (localStorage). Nada vai para o banco. */
const KEY = "gastos:aulas-progresso";

export interface AulaProgresso { concluida: boolean; acertos: number; total: number }
export type Progresso = Record<string, AulaProgresso>;

export function lerProgresso(): Progresso {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const out: Progresso = {};
    for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
      const o = v as Partial<AulaProgresso>;
      if (o && typeof o.concluida === "boolean" && Number.isFinite(o.acertos) && Number.isFinite(o.total)) out[id] = { concluida: o.concluida, acertos: Number(o.acertos), total: Number(o.total) };
    }
    return out;
  } catch {
    return {};
  }
}

export function gravarProgresso(p: Progresso): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* modo privado ou cota cheia: o progresso só não persiste */
  }
}

export function resumoProgresso(p: Progresso, ids: readonly string[]): { feitas: number; total: number; pct: number } {
  const feitas = ids.filter((id) => p[id]?.concluida).length;
  return { feitas, total: ids.length, pct: ids.length ? feitas / ids.length : 0 };
}
