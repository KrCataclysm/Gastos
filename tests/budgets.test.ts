import { describe, expect, it } from "vitest";
import { buildBudgetRecord, findBudgetSlot, type BudgetContext } from "@/lib/budgets";
import type { Budget } from "@/types";

const row = (over: Partial<Budget>): Budget => ({
  id: "b1",
  user_id: "u1",
  profile_id: "p1",
  category_id: "c1",
  year: 2026,
  month: 11,
  amount: 100,
  deleted_at: null,
  created_at: "2026-11-01T10:00:00.000Z",
  updated_at: "2026-11-01T10:00:00.000Z",
  ...over,
});

let seq = 0;
const ctx = (over: Partial<BudgetContext> = {}): BudgetContext => ({
  userId: "u1",
  profileId: "p1",
  now: "2026-12-08T12:00:00.000Z",
  newId: () => `novo-${++seq}`,
  defaultYear: 2026,
  defaultMonth: 12,
  ...over,
});

describe("findBudgetSlot", () => {
  it("acha a linha do mesmo (categoria, ano, mês)", () => {
    expect(findBudgetSlot([row({})], "c1", 2026, 11)?.id).toBe("b1");
  });
  it("ignora outra categoria, outro mês e outro ano", () => {
    const rows = [row({ category_id: "c2" }), row({ month: 10 }), row({ year: 2025 })];
    expect(findBudgetSlot(rows, "c1", 2026, 11)).toBeUndefined();
  });
  it("acha também a linha apagada logicamente", () => {
    expect(findBudgetSlot([row({ deleted_at: "2026-11-02T00:00:00.000Z" })], "c1", 2026, 11)?.id).toBe("b1");
  });
  it("prefere a ativa; entre iguais, a mais recente", () => {
    const rows = [
      row({ id: "apagada", deleted_at: "2026-11-02T00:00:00.000Z", updated_at: "2026-11-05T00:00:00.000Z" }),
      row({ id: "velha", updated_at: "2026-11-01T00:00:00.000Z" }),
      row({ id: "nova", updated_at: "2026-11-03T00:00:00.000Z" }),
    ];
    expect(findBudgetSlot(rows, "c1", 2026, 11)?.id).toBe("nova");
  });
});

describe("buildBudgetRecord", () => {
  it("cria id novo só quando não existe linha", () => {
    const r = buildBudgetRecord([], { category_id: "c1", year: 2026, month: 11, amount: 50 }, ctx());
    expect(r.id).toMatch(/^novo-/);
    expect(r.amount).toBe(50);
    expect(r.deleted_at).toBeNull();
    expect(r.created_at).toBe("2026-12-08T12:00:00.000Z");
  });

  it("salvar duas vezes a mesma categoria e mês não cria linha nova", () => {
    const rows: Budget[] = [];
    const first = buildBudgetRecord(rows, { category_id: "c1", year: 2026, month: 11, amount: 50 }, ctx());
    rows.push(first);
    const second = buildBudgetRecord(rows, { category_id: "c1", year: 2026, month: 11, amount: 80 }, ctx({ now: "2026-12-08T12:05:00.000Z" }));
    expect(second.id).toBe(first.id);
    expect(second.amount).toBe(80);
    expect(second.created_at).toBe(first.created_at);
    expect(second.updated_at).toBe("2026-12-08T12:05:00.000Z");
  });

  it("reaproveita o id de linha existente (sem id no formulário) e atualiza o valor", () => {
    const r = buildBudgetRecord([row({})], { category_id: "c1", year: 2026, month: 11, amount: 300 }, ctx());
    expect(r.id).toBe("b1");
    expect(r.amount).toBe(300);
  });

  it("reaproveita a linha apagada, limpa deleted_at e atualiza o valor", () => {
    const apagada = row({ deleted_at: "2026-11-02T00:00:00.000Z" });
    const r = buildBudgetRecord([apagada], { category_id: "c1", year: 2026, month: 11, amount: 70 }, ctx());
    expect(r.id).toBe("b1");
    expect(r.deleted_at).toBeNull();
    expect(r.amount).toBe(70);
    expect(r.created_at).toBe(apagada.created_at);
  });

  it("mês diferente continua criando linha nova", () => {
    const r = buildBudgetRecord([row({})], { category_id: "c1", year: 2026, month: 12, amount: 70 }, ctx());
    expect(r.id).not.toBe("b1");
  });

  it("edição por id mantém categoria, mês e valor quando não vêm no input", () => {
    const r = buildBudgetRecord([row({})], { id: "b1" }, ctx());
    expect(r).toMatchObject({ id: "b1", category_id: "c1", year: 2026, month: 11, amount: 100 });
  });

  it("sem ano e mês usa os padrões do contexto", () => {
    const r = buildBudgetRecord([], { category_id: "c9", amount: 10 }, ctx());
    expect(r).toMatchObject({ year: 2026, month: 12 });
  });
});
