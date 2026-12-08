import { useEffect, useState } from "react";
import { CalendarCheck, X } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { dateInZone, dismissReminderFor, getReminderDismissedOn, shouldShowReminder } from "@/lib/reminder";

/** Cartão discreto do Início: "Você ainda não registrou nada hoje". Some ao lançar ou ao dispensar (vale só por hoje). */
export function TodayReminder({ onAdd }: { onAdd: () => void }) {
  const { transactions } = useData();
  const [today, setToday] = useState(() => dateInZone(new Date()));
  const [dismissedOn, setDismissedOn] = useState<string | null>(() => getReminderDismissedOn());

  // Com o app aberto na virada do dia, o cartão acompanha.
  useEffect(() => {
    const tick = () => setToday(dateInZone(new Date()));
    const timer = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  if (!shouldShowReminder(transactions, today, dismissedOn)) return null;

  return (
    <section className="reminder no-print" aria-label="Lembrete de hoje">
      <CalendarCheck size={18} aria-hidden />
      <div className="reminder__text">Você ainda não registrou nada hoje.</div>
      <button type="button" className="btn btn--primary btn--sm" onClick={onAdd}>Lançar agora</button>
      <button
        type="button"
        className="btn btn--ghost btn--sm btn--icon"
        aria-label="Dispensar o lembrete por hoje"
        title="Dispensar por hoje"
        onClick={() => {
          dismissReminderFor(today);
          setDismissedOn(today);
        }}
      >
        <X size={16} aria-hidden />
      </button>
    </section>
  );
}
