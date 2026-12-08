import { beforeEach, describe, expect, it, vi } from "vitest";
import type { QueuedMutation } from "@/types";

// Fila em memória no lugar do IndexedDB e Supabase falso: testa o envio de verdade, sem rede.
const store = vi.hoisted(() => ({ queue: [] as QueuedMutation[], upserts: [] as string[], failIds: new Set<string>(), gate: null as null | Promise<void> }));

vi.mock("@/lib/db", async () => {
  const { ownedBy } = await import("@/lib/queue");
  return {
    enqueueMutation: async (m: QueuedMutation) => void store.queue.push(m),
    getQueueFor: async (uid: string) => ownedBy(store.queue, uid),
    removeFromQueue: async (id: string) => void (store.queue = store.queue.filter((m) => m.queue_id !== id)),
    getMeta: async () => undefined,
    setMeta: async () => undefined,
    putLocal: async () => undefined,
  };
});
vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: () => ({
      upsert: async (record: { id: string }) => {
        if (store.gate) await store.gate;
        if (store.failIds.has(record.id)) return { error: new Error("falhou") };
        store.upserts.push(record.id);
        return { error: null };
      },
      delete: () => ({ eq: async () => ({ error: null }) }),
      insert: async () => ({ error: null }),
    }),
  },
}));

vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} });
vi.stubGlobal("document", { addEventListener() {}, removeEventListener() {}, visibilityState: "visible" });
vi.stubGlobal("navigator", { onLine: true });

import { syncEngine } from "@/lib/sync";

let n = 0;
const m = (id: string, user_id: string): QueuedMutation => ({
  queue_id: `q${++n}`,
  table: "transactions",
  op: "upsert",
  record: { id, user_id },
  created_at: `2026-12-08T10:00:${String(n).padStart(2, "0")}.000Z`,
});

beforeEach(() => {
  store.queue = [];
  store.upserts = [];
  store.failIds = new Set();
  store.gate = null;
  syncEngine.dispose();
  syncEngine.init("a", () => undefined);
  (navigator as { onLine: boolean }).onLine = true;
});

describe("SyncEngine.flushPending", () => {
  it("envia a fila e devolve 0 pendentes", async () => {
    store.queue = [m("t1", "a"), m("t2", "a")];
    expect(await syncEngine.flushPending()).toBe(0);
    expect(store.upserts).toEqual(["t1", "t2"]);
    expect(store.queue).toHaveLength(0);
  });

  it("não reenvia itens de outra pessoa e os preserva na fila", async () => {
    store.queue = [m("do-outro", "b"), m("meu", "a")];
    expect(await syncEngine.flushPending()).toBe(0);
    expect(store.upserts).toEqual(["meu"]);
    expect(store.queue.map((x) => x.record.id)).toEqual(["do-outro"]);
  });

  it("se o envio falha, o item continua na fila e a contagem o reflete", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    store.queue = [m("ok", "a"), m("ruim", "a"), m("depois", "a")];
    store.failIds.add("ruim");
    expect(await syncEngine.flushPending()).toBe(2);
    expect(store.queue.map((x) => x.record.id)).toEqual(["ruim", "depois"]);
  });

  it("offline: não envia nada e devolve quantos estão pendentes", async () => {
    (navigator as { onLine: boolean }).onLine = false;
    store.queue = [m("t1", "a")];
    expect(await syncEngine.flushPending()).toBe(1);
    expect(store.upserts).toEqual([]);
  });

  it("espera a sincronização em andamento antes de enviar", async () => {
    let release!: () => void;
    store.gate = new Promise<void>((r) => (release = r));
    store.queue = [m("t1", "a")];
    const andamento = syncEngine.flushPending();
    await Promise.resolve();
    store.queue.push(m("t2", "a"));
    const segundo = syncEngine.flushPending();
    store.gate = null;
    release();
    expect(await andamento).toBeGreaterThanOrEqual(0);
    expect(await segundo).toBe(0);
    expect(store.queue).toHaveLength(0);
    expect(store.upserts.sort()).toEqual(["t1", "t2"]);
  });

  it("sem usuário ativo devolve 0", async () => {
    syncEngine.dispose();
    store.queue = [m("t1", "a")];
    expect(await syncEngine.flushPending()).toBe(0);
  });
});
