import { beforeEach, describe, expect, it, vi } from "vitest";
import { AULAS, GLOSSARIO, TRILHAS, totalPerguntas } from "@/lib/aulas";
import { gravarProgresso, lerProgresso, resumoProgresso } from "@/lib/progress";

describe("trilha de aulas", () => {
  it("cobre as 16 aulas com ids únicos e trilha válida", () => {
    expect(AULAS).toHaveLength(16);
    expect(new Set(AULAS.map((a) => a.id)).size).toBe(16);
    for (const a of AULAS) expect(Object.keys(TRILHAS)).toContain(a.trilha);
  });
  it("toda aula tem conteúdo e pelo menos uma pergunta bem formada", () => {
    for (const a of AULAS) {
      expect(a.pontos.length).toBeGreaterThanOrEqual(3);
      expect(a.noDinheiro.length).toBeGreaterThan(20);
      expect(a.quiz.length).toBeGreaterThanOrEqual(1);
      for (const q of a.quiz) {
        expect(q.opcoes.length).toBeGreaterThanOrEqual(2);
        expect(Number.isInteger(q.certa) && q.certa >= 0 && q.certa < q.opcoes.length).toBe(true);
        expect(q.porque.length).toBeGreaterThan(10);
      }
    }
    expect(totalPerguntas()).toBeGreaterThanOrEqual(16);
  });
  it("atalhos apontam para rotas internas", () => {
    for (const a of AULAS) if (a.atalho) expect(a.atalho.to.startsWith("/")).toBe(true);
  });
  it("glossário sem termos repetidos", () => {
    expect(new Set(GLOSSARIO.map((g) => g.termo)).size).toBe(GLOSSARIO.length);
  });
});

describe("progresso", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
  });
  it("grava e relê", () => {
    gravarProgresso({ dmaic: { concluida: true, acertos: 2, total: 2 } });
    expect(lerProgresso().dmaic).toEqual({ concluida: true, acertos: 2, total: 2 });
  });
  it("ignora lixo no armazenamento", () => {
    store.set("gastos:aulas-progresso", "{nao json");
    expect(lerProgresso()).toEqual({});
    store.set("gastos:aulas-progresso", JSON.stringify({ a: { concluida: "sim" }, b: { concluida: true, acertos: 1, total: 2 } }));
    expect(Object.keys(lerProgresso())).toEqual(["b"]);
    store.set("gastos:aulas-progresso", "[1,2]");
    expect(lerProgresso()).toEqual({});
  });
  it("resumo conta só as concluídas da lista", () => {
    const r = resumoProgresso({ x: { concluida: true, acertos: 1, total: 1 }, y: { concluida: false, acertos: 0, total: 1 } }, ["x", "y", "z"]);
    expect(r.feitas).toBe(1);
    expect(r.total).toBe(3);
    expect(r.pct).toBeCloseTo(1 / 3);
  });
});

import { COBERTURA } from "@/lib/aulas";
describe("cobertura da disciplina", () => {
  it("toda aula está mapeada para pelo menos uma funcionalidade", () => {
    expect(COBERTURA.map((c) => c.aula).sort()).toEqual(AULAS.map((a) => a.id).sort());
    for (const c of COBERTURA) expect(c.itens.length).toBeGreaterThanOrEqual(1);
  });
  it("links internos têm rota conhecida", () => {
    const rotas = ["/checkup", "/relatorios", "/metas", "/projetos", "/ferramentas", "/aulas"];
    for (const c of COBERTURA) for (const i of c.itens) expect(rotas.some((r) => i.to === r || i.to.startsWith(r + "?"))).toBe(true);
  });
  it("links de ferramentas apontam para ferramentas existentes", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("src/pages/ToolsPage.tsx", "utf8");
    for (const c of COBERTURA) for (const i of c.itens) {
      const m = i.to.match(/ferramenta=([\w-]+)/);
      if (m) expect(src.includes(`id: "${m[1]}"`)).toBe(true);
    }
  });
});
