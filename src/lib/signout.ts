export interface SignOutResult {
  /** false = não saiu: há itens pendentes e a pessoa ainda não confirmou */
  signedOut: boolean;
  /** itens da fila desta pessoa que não foram enviados */
  pending: number;
}

export interface SignOutDeps {
  /** tenta enviar a fila e devolve quantos itens seguem pendentes */
  flush: () => Promise<number>;
  /** encerra a sessão no Supabase */
  remoteSignOut: () => Promise<unknown>;
  /** apaga os dados locais, preservando a fila de envio */
  clearLocal: () => Promise<void>;
}

/** Tempo máximo esperando o envio antes de sair (rede lenta não pode prender a saída). */
export const FLUSH_TIMEOUT_MS = 8000;

/**
 * Sair da conta sem perder lançamentos:
 *  1. tenta enviar a fila ANTES de encerrar a sessão (depois dela o servidor recusaria);
 *  2. se sobrou item e a pessoa não confirmou (`force`), NÃO sai e devolve a contagem;
 *  3. ao sair, os dados locais são apagados mas a fila é preservada para reenvio no próximo login do mesmo dono.
 * `flush` que falha ou estoura o tempo conta como "não sei": usa `peek` para contar o que restou.
 */
export async function runSignOut(
  deps: SignOutDeps & { peek: () => Promise<number> },
  force = false,
  timeoutMs = FLUSH_TIMEOUT_MS,
): Promise<SignOutResult> {
  let pending: number;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    pending = await Promise.race([
      deps.flush(),
      new Promise<number>((resolve) => {
        timer = setTimeout(() => resolve(-1), timeoutMs);
      }),
    ]);
  } catch {
    pending = -1;
  } finally {
    if (timer) clearTimeout(timer);
  }
  if (pending < 0) pending = await deps.peek();
  if (pending > 0 && !force) return { signedOut: false, pending };
  await deps.remoteSignOut();
  await deps.clearLocal();
  return { signedOut: true, pending };
}
