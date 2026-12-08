import { describe, expect, it } from "vitest";
import { dateInZone, hasEntryOn, shouldShowReminder } from "@/lib/reminder";

describe("dateInZone (dia de hoje em Brasília)", () => {
  it("21h em Brasília ainda é o mesmo dia, embora já seja amanhã em UTC", () => {
    // 2026-12-09T00:30Z = 21:30 de 08/12 em Brasília (UTC-3)
    const instante = new Date("2026-12-09T00:30:00.000Z");
    expect(instante.toISOString().slice(0, 10)).toBe("2026-12-09");
    expect(dateInZone(instante)).toBe("2026-12-08");
  });
  it("logo depois da meia-noite de Brasília vira o dia seguinte", () => {
    expect(dateInZone(new Date("2026-12-09T03:00:00.000Z"))).toBe("2026-12-09");
    expect(dateInZone(new Date("2026-12-09T02:59:59.000Z"))).toBe("2026-12-08");
  });
  it("virada de mês e de ano", () => {
    expect(dateInZone(new Date("2027-01-01T02:00:00.000Z"))).toBe("2026-12-31");
    expect(dateInZone(new Date("2027-01-01T03:00:00.000Z"))).toBe("2027-01-01");
  });
  it("meio do dia em UTC cai no mesmo dia", () => {
    expect(dateInZone(new Date("2026-06-15T15:00:00.000Z"))).toBe("2026-06-15");
  });
  it("aceita outro fuso quando informado", () => {
    expect(dateInZone(new Date("2026-12-09T00:30:00.000Z"), "UTC")).toBe("2026-12-09");
  });
});

describe("hasEntryOn / shouldShowReminder", () => {
  const tx = (date: string, deleted_at: string | null = null) => ({ date, deleted_at });

  it("sem lançamento de hoje: aparece", () => {
    expect(shouldShowReminder([tx("2026-12-07")], "2026-12-08", null)).toBe(true);
    expect(shouldShowReminder([], "2026-12-08", null)).toBe(true);
  });
  it("com lançamento de hoje: some", () => {
    expect(shouldShowReminder([tx("2026-12-08")], "2026-12-08", null)).toBe(false);
  });
  it("lançamento de hoje apagado não conta", () => {
    expect(hasEntryOn([tx("2026-12-08", "2026-12-08T10:00:00.000Z")], "2026-12-08")).toBe(false);
  });
  it("dispensado hoje: some; dispensado ontem: volta a aparecer", () => {
    expect(shouldShowReminder([], "2026-12-08", "2026-12-08")).toBe(false);
    expect(shouldShowReminder([], "2026-12-08", "2026-12-07")).toBe(true);
  });
  it("lançamento futuro ou passado não conta como hoje", () => {
    expect(hasEntryOn([tx("2026-12-09"), tx("2026-12-01")], "2026-12-08")).toBe(false);
  });
});
