import { describe, expect, it } from "vitest";
import { capability, capabilityVerdict, dpmo, gut, normInv, rpn, servqualGaps, sigmaLevel } from "@/lib/sixsigma";

describe("sixsigma", () => {
  it("normInv bate com valores conhecidos", () => {
    expect(normInv(0.5)).toBeCloseTo(0, 6);
    expect(normInv(0.975)).toBeCloseTo(1.959964, 4);
    expect(normInv(1 - 3.4e-6)).toBeCloseTo(4.5, 2);
    expect(Number.isNaN(normInv(0))).toBe(true);
    expect(Number.isNaN(normInv(1))).toBe(true);
  });
  it("3,4 DPMO equivale a 6 sigma (aula 11)", () => {
    expect(sigmaLevel(3.4)).toBeCloseTo(6, 1);
    expect(sigmaLevel(66807)).toBeCloseTo(3, 1);
    expect(sigmaLevel(308537)).toBeCloseTo(2, 1);
  });
  it("sigmaLevel rejeita entradas inválidas", () => {
    expect(sigmaLevel(0)).toBeNull();
    expect(sigmaLevel(1_000_000)).toBeNull();
    expect(sigmaLevel(-1)).toBeNull();
  });
  it("dpmo", () => {
    expect(dpmo(5, 1000, 1)).toBe(5000);
    expect(dpmo(10, 500, 4)).toBe(5000);
    expect(dpmo(1, 0)).toBeNull();
    expect(dpmo(11, 10)).toBeNull();
    expect(dpmo(-1, 10)).toBeNull();
  });
  it("exemplo do envase de 1000 g ± 15 g com σ = 2,5 g tem Cp = 2 (aula 11)", () => {
    const c = capability(1000, 2.5, 1015, 985)!;
    expect(c.cp).toBeCloseTo(2, 6);
    expect(c.cpk).toBeCloseTo(2, 6);
  });
  it("Cpk cai quando o processo está descentrado", () => {
    const c = capability(1008, 2.5, 1015, 985)!;
    expect(c.cp).toBeCloseTo(2, 6);
    expect(c.cpk).toBeCloseTo(0.9333, 3);
    expect(capabilityVerdict(c.cpk).tone).toBe("over");
    expect(capabilityVerdict(1.1).tone).toBe("warn");
    expect(capabilityVerdict(1.5).tone).toBe("ok");
  });
  it("capability rejeita sigma ou limites inválidos", () => {
    expect(capability(10, 0, 12, 8)).toBeNull();
    expect(capability(10, 1, 8, 12)).toBeNull();
  });
  it("rpn exige inteiros de 1 a 10", () => {
    expect(rpn(8, 5, 4)).toBe(160);
    expect(rpn(0, 5, 4)).toBeNull();
    expect(rpn(11, 5, 4)).toBeNull();
    expect(rpn(2.5, 5, 4)).toBeNull();
  });
  it("gut reproduz a tabela da aula 7", () => {
    expect(gut(5, 5, 5)).toBe(125);
    expect(gut(5, 4, 4)).toBe(80);
    expect(gut(3, 3, 4)).toBe(36);
    expect(gut(6, 1, 1)).toBeNull();
  });
  it("servqual: gap = percepção − expectativa", () => {
    const g = servqualGaps([{ dimension: "Confiabilidade", expectation: 4.5, perception: 3.5 }, { dimension: "Empatia", expectation: 3, perception: 4 }]);
    expect(g[0].gap).toBe(-1);
    expect(g[1].gap).toBe(1);
  });
});
