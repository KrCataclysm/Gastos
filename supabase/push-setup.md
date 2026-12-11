# Lembretes push — configuração (uma vez)

1. Gere as chaves VAPID: `npx web-push generate-vapid-keys`
2. GitHub → repo Gastos → Settings → Secrets and variables → Actions → **Variables**:
   `VITE_VAPID_PUBLIC_KEY` = chave pública.
3. Supabase → Edge Functions → Secrets: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
   (ex.: `mailto:seu@email.com`) e `CRON_SECRET` (qualquer texto longo aleatório).
4. SQL Editor (troque SEU_CRON_SECRET pelo mesmo valor do passo 3). 8h de Fortaleza = 11:00 UTC:

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('bill-reminders', '0 11 * * *', $$
  select net.http_post(
    url := 'https://khizjnhphngxbzveiguv.supabase.co/functions/v1/send-bill-reminders',
    headers := jsonb_build_object('x-cron-secret', 'SEU_CRON_SECRET')
  );
$$);
```
5. No iPhone: Safari → Compartilhar → Adicionar à Tela de Início → abrir pelo ícone → Configurações → Ativar lembretes.
