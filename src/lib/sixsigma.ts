/** Cálculos de Seis Sigma, capacidade, FMEA e SERVQUAL (Aulas 11, 15 e 22). Funções puras, sem rede nem banco. */

/** Inversa da normal padrão (Acklam). Retorna z tal que P(Z ≤ z) = p, para 0 < p < 1. */
export function normInv(p: number): number {
  if (!(p > 0 && p < 1)) return NaN;
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (p < lo) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - lo) return -normInv(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/** Defeitos por milhão de oportunidades. */
export function dpmo(defects: number, units: number, opportunities = 1): number | null {
  const base = units * opportunities;
  if (!(base > 0) || defects < 0 || defects > base) return null;
  return (defects / base) * 1_000_000;
}

/** Nível sigma de curto prazo (convenção Motorola: deslocamento de 1,5σ). 3,4 DPMO ≈ 6σ. */
export function sigmaLevel(dpmoValue: number, shift = 1.5): number | null {
  if (!(dpmoValue >= 0) || dpmoValue >= 1_000_000) return null;
  if (dpmoValue === 0) return null;
  return normInv(1 - dpmoValue / 1_000_000) + shift;
}

export interface Capability { cp: number; cpk: number; sigma: number; mean: number }

/** Índices de capacidade do processo. Especificação com limites inferior (LIE) e superior (LSE). */
export function capability(mean: number, sigma: number, lse: number, lie: number): Capability | null {
  if (!(sigma > 0) || !(lse > lie)) return null;
  const cp = (lse - lie) / (6 * sigma);
  const cpk = Math.min((lse - mean) / (3 * sigma), (mean - lie) / (3 * sigma));
  return { cp, cpk, sigma, mean };
}

export function capabilityVerdict(cpk: number): { label: string; tone: "ok" | "warn" | "over" } {
  if (cpk >= 1.33) return { label: "Capaz", tone: "ok" };
  if (cpk >= 1) return { label: "Marginal: exige controle", tone: "warn" };
  return { label: "Incapaz: gera itens fora do limite", tone: "over" };
}

/** Número de Prioridade de Risco do FMEA: Severidade × Ocorrência × Detecção (cada 1 a 10). */
export function rpn(severity: number, occurrence: number, detection: number): number | null {
  const ok = (n: number) => Number.isInteger(n) && n >= 1 && n <= 10;
  return ok(severity) && ok(occurrence) && ok(detection) ? severity * occurrence * detection : null;
}

export const SERVQUAL_DIMENSIONS = ["Tangibilidade", "Confiabilidade", "Responsividade", "Segurança", "Empatia"] as const;
export type ServqualDimension = (typeof SERVQUAL_DIMENSIONS)[number];

/** Lacuna (gap) = percepção − expectativa. Negativa significa serviço abaixo do esperado. */
export function servqualGaps(rows: readonly { dimension: ServqualDimension; expectation: number; perception: number }[]) {
  return rows.map((r) => ({ ...r, gap: Math.round((r.perception - r.expectation) * 100) / 100 }));
}

/** Pontuação GUT (Gravidade × Urgência × Tendência, 1 a 5). */
export function gut(g: number, u: number, t: number): number | null {
  const ok = (n: number) => Number.isInteger(n) && n >= 1 && n <= 5;
  return ok(g) && ok(u) && ok(t) ? g * u * t : null;
}
