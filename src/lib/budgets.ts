import type { Budget } from "@/types";

type Slot = Pick<Budget, "category_id" | "year" | "month" | "deleted_at" | "updated_at">;

/**
 * Procura a linha do mesmo (categoria, ano, mês), inclusive apagada logicamente.
 * O banco tem `unique (category_id, year, month)` e a linha apagada continua ocupando esse lugar:
 * criar outra com id novo violaria a restrição e travaria a fila de sincronização.
 * Se houver mais de uma (ex.: sobra de versões antigas do app), prefere a ativa e, depois, a mais recente.
 */
export function findBudgetSlot<T extends Slot>(
  rows: readonly T[],
  categoryId: string,
  year: number,
  month: number,
): T | undefined {
  return rows
    .filter((b) => b.category_id === categoryId && b.year === year && b.month === month)
    .sort(
      (a, b) =>
        Number(Boolean(a.deleted_at)) - Number(Boolean(b.deleted_at)) || b.updated_at.localeCompare(a.updated_at),
    )[0];
}

export interface BudgetInput {
  id?: string;
  category_id?: string;
  year?: number;
  month?: number;
  amount?: number;
}

export interface BudgetContext {
  userId: string;
  profileId: string;
  /** ISO do momento do salvamento */
  now: string;
  newId: () => string;
  defaultYear: number;
  defaultMonth: number;
}

/**
 * Monta o registro a gravar. Reaproveita o id da linha existente para o mesmo (categoria, ano, mês),
 * atualiza o valor e limpa `deleted_at`. Só gera id novo quando não existe nenhuma linha.
 * `rows` deve conter TODAS as linhas locais, inclusive as apagadas.
 */
export function buildBudgetRecord(rows: readonly Budget[], input: BudgetInput, ctx: BudgetContext): Budget {
  const byId = input.id ? rows.find((b) => b.id === input.id) : undefined;
  const categoryId = input.category_id ?? byId?.category_id ?? "";
  const year = input.year ?? byId?.year ?? ctx.defaultYear;
  const month = input.month ?? byId?.month ?? ctx.defaultMonth;
  const slot = categoryId ? findBudgetSlot(rows, categoryId, year, month) : undefined;
  const existing = slot ?? byId;
  return {
    id: existing?.id ?? input.id ?? ctx.newId(),
    user_id: ctx.userId,
    profile_id: ctx.profileId,
    category_id: categoryId,
    year,
    month,
    amount: input.amount ?? existing?.amount ?? 0,
    deleted_at: null,
    created_at: existing?.created_at ?? ctx.now,
    updated_at: ctx.now,
  };
}
