import type { QueuedMutation } from "@/types";

/** Dono de um item da fila (todo registro sincronizado carrega `user_id`). Sem dono conhecido = nunca é enviado. */
export function mutationOwner(m: Pick<QueuedMutation, "record">): string | null {
  const id = (m.record as { user_id?: unknown }).user_id;
  return typeof id === "string" && id ? id : null;
}

/** Só os itens da pessoa informada: quem entra no mesmo aparelho depois não herda (nem reenvia) a fila de outra. */
export function ownedBy<T extends Pick<QueuedMutation, "record">>(queue: readonly T[], userId: string): T[] {
  return queue.filter((m) => mutationOwner(m) === userId);
}

export function pendingMessage(n: number): string {
  const what = n === 1 ? "1 alteração ainda não foi enviada" : `${n} alterações ainda não foram enviadas`;
  return `${what} ao servidor. Elas ficam guardadas neste aparelho e são enviadas quando você entrar de novo. Sair mesmo assim?`;
}
