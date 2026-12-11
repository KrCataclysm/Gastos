// Edge Function: envia push das contas fixas atrasadas ou que vencem em até 3 dias.
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET
// (SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já vêm injetadas.)
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const DUE_SOON_DAYS = 3;

function fortalezaToday(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza" }).format(d); // YYYY-MM-DD
}

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== Deno.env.get("CRON_SECRET")) {
    return new Response("unauthorized", { status: 401 });
  }
  webpush.setVapidDetails(
    Deno.env.get("VAPID_SUBJECT") ?? "mailto:contato@example.com",
    Deno.env.get("VAPID_PUBLIC_KEY")!,
    Deno.env.get("VAPID_PRIVATE_KEY")!,
  );
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const today = fortalezaToday();
  const limit = fortalezaToday(DUE_SOON_DAYS);

  const { data: bills, error } = await db
    .from("recurring_transactions")
    .select("user_id, description, amount, next_run_date")
    .eq("active", true)
    .eq("type", "expense")
    .is("deleted_at", null)
    .lte("next_run_date", limit);
  if (error) return new Response(error.message, { status: 500 });

  const byUser = new Map<string, { overdue: string[]; soon: string[] }>();
  for (const b of bills ?? []) {
    const e = byUser.get(b.user_id) ?? { overdue: [], soon: [] };
    (b.next_run_date < today ? e.overdue : e.soon).push(b.description);
    byUser.set(b.user_id, e);
  }

  let sent = 0, removed = 0;
  for (const [userId, e] of byUser) {
    const parts: string[] = [];
    if (e.overdue.length) parts.push(`${e.overdue.length} atrasada(s): ${e.overdue.slice(0, 3).join(", ")}`);
    if (e.soon.length) parts.push(`vencem em até ${DUE_SOON_DAYS} dias: ${e.soon.slice(0, 3).join(", ")}`);
    const payload = JSON.stringify({
      title: e.overdue.length ? "Conta atrasada" : "Conta vencendo",
      body: parts.join(" · "),
      url: "contas-do-mes",
    });
    const { data: subs } = await db.from("push_subscriptions").select("id, endpoint, p256dh, auth").eq("user_id", userId);
    for (const s of subs ?? []) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload);
        sent++;
      } catch (err) {
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) {
          await db.from("push_subscriptions").delete().eq("id", s.id);
          removed++;
        }
      }
    }
  }
  return Response.json({ users: byUser.size, sent, removed });
});
