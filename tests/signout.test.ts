import { describe, expect, it, vi } from "vitest";
import { runSignOut } from "@/lib/signout";
import { mutationOwner, ownedBy, pendingMessage } from "@/lib/queue";

function deps(flushResult: number | Error, peekResult = 0) {
  const calls: string[] = [];
  return {
    calls,
    d: {
      flush: vi.fn(async () => {
        calls.push("flush");
        if (flushResult instanceof Error) throw flushResult;
        return flushResult;
      }),
      peek: vi.fn(async () => peekResult),
      remoteSignOut: vi.fn(async () => void calls.push("remote")),
      clearLocal: vi.fn(async () => void calls.push("clear")),
    },
  };
}

describe("runSignOut", () => {
  it("envia antes de sair; fila vazia: sai e limpa os dados locais, nessa ordem", async () => {
    const { d, calls } = deps(0);
    expect(await runSignOut(d)).toEqual({ signedOut: true, pending: 0 });
    expect(calls).toEqual(["flush", "remote", "clear"]);
  });

  it("sobrou item e não confirmou: NÃO sai nem apaga nada", async () => {
    const { d, calls } = deps(3);
    expect(await runSignOut(d)).toEqual({ signedOut: false, pending: 3 });
    expect(calls).toEqual(["flush"]);
    expect(d.remoteSignOut).not.toHaveBeenCalled();
    expect(d.clearLocal).not.toHaveBeenCalled();
  });

  it("sobrou item e confirmou (force): sai e limpa só os dados (a fila é preservada por clearLocal)", async () => {
    const { d, calls } = deps(2);
    expect(await runSignOut(d, true)).toEqual({ signedOut: true, pending: 2 });
    expect(calls).toEqual(["flush", "remote", "clear"]);
  });

  it("envio que falha com erro conta o que restou na fila e não sai", async () => {
    const { d } = deps(new Error("rede"), 4);
    expect(await runSignOut(d)).toEqual({ signedOut: false, pending: 4 });
    expect(d.peek).toHaveBeenCalled();
    expect(d.remoteSignOut).not.toHaveBeenCalled();
  });

  it("envio que estoura o tempo não prende a saída: conta a fila e não sai", async () => {
    const d = {
      flush: () => new Promise<number>(() => undefined),
      peek: vi.fn(async () => 1),
      remoteSignOut: vi.fn(async () => undefined),
      clearLocal: vi.fn(async () => undefined),
    };
    expect(await runSignOut(d, false, 20)).toEqual({ signedOut: false, pending: 1 });
    expect(d.clearLocal).not.toHaveBeenCalled();
  });

  it("estourou o tempo mas a fila está vazia: sai normalmente", async () => {
    const d = {
      flush: () => new Promise<number>(() => undefined),
      peek: vi.fn(async () => 0),
      remoteSignOut: vi.fn(async () => undefined),
      clearLocal: vi.fn(async () => undefined),
    };
    expect(await runSignOut(d, false, 20)).toEqual({ signedOut: true, pending: 0 });
  });
});

describe("fila por dono", () => {
  const item = (user_id?: unknown) => ({ record: { id: "x", user_id } as Record<string, unknown> });

  it("só devolve itens da pessoa informada", () => {
    const q = [item("a"), item("b"), item("a")];
    expect(ownedBy(q, "a")).toHaveLength(2);
    expect(ownedBy(q, "b")).toHaveLength(1);
    expect(ownedBy(q, "c")).toHaveLength(0);
  });

  it("item sem dono conhecido nunca é enviado", () => {
    expect(mutationOwner(item(undefined))).toBeNull();
    expect(mutationOwner(item(""))).toBeNull();
    expect(ownedBy([item(undefined)], "a")).toHaveLength(0);
  });

  it("mensagem no singular e no plural", () => {
    expect(pendingMessage(1)).toContain("1 alteração ainda não foi enviada");
    expect(pendingMessage(5)).toContain("5 alterações ainda não foram enviadas");
    expect(pendingMessage(2)).toContain("Sair mesmo assim?");
  });
});
