import { CalendarDays, Clock3, ListChecks } from "lucide-react";
import { endLabel, localDateKey, timeMinutes, type Activity, type Routine } from "./routine";
import styles from "./planner.module.css";

export function TodayOverview({ activities, checked, now }: {
  activities: Activity[];
  checked: Set<string>;
  now: Date | null;
}) {
  const open = activities.filter(({ id }) => !checked.has(id));
  const complete = activities.length - open.length;
  const percent = activities.length ? Math.round(100 * complete / activities.length) : 0;
  const minute = now ? now.getHours() * 60 + now.getMinutes() : 0;
  const upcoming = open.find(({ start, duration }) => timeMinutes(start) + duration > minute);
  const featured = upcoming ?? open[0];
  const featuredLabel = upcoming
    ? timeMinutes(upcoming.start) <= minute ? "Scheduled now" : "Up next"
    : "Still on your list";

  return (
    <section aria-labelledby="routine-overview-heading" className="flex min-w-0 flex-col overflow-hidden rounded-3xl bg-[#143e33] text-white shadow-sm">
      <div className={`${styles.overview} grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4 sm:gap-8 sm:p-6`}>
        <div className="min-w-0">
          <h2 id="routine-overview-heading" className="flex items-center gap-2 text-sm font-semibold text-[#cce3d9]"><ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" /> Today’s progress</h2>
          <p className="mt-1 font-heading text-xl font-bold leading-snug min-[360px]:text-2xl sm:text-[1.75rem]">
            {now ? <><span className="tabular-nums">{complete} of {activities.length}</span> complete</> : "Loading your plan…"}
          </p>
          {now && <p className="mt-1 text-sm text-[#cce3d9]">{open.length ? `${open.length} ${open.length === 1 ? "activity" : "activities"} left` : "You’ve checked off your whole plan."}</p>}
        </div>
        <div
          role="progressbar"
          aria-label="Daily progress"
          aria-valuenow={now ? percent : undefined}
          aria-valuemin={0}
          aria-valuemax={100}
          className="grid h-[4.25rem] w-[4.25rem] shrink-0 place-items-center rounded-full p-[5px] sm:h-20 sm:w-20"
          style={{ background: `conic-gradient(#c6e7ad ${percent}%, #447464 0)` }}
        >
          <span className="grid h-full w-full place-items-center rounded-full bg-[#214d3e] text-lg font-bold tabular-nums sm:text-2xl">{now ? `${percent}%` : "–"}</span>
        </div>
      </div>
      {now && featured && (
        <div className="flex items-start gap-2.5 border-t border-white/20 bg-black/10 px-4 py-3 sm:px-6">
          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#cce3d9]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#cce3d9]">{featuredLabel}</p>
            <p className="mt-0.5 break-words text-sm font-semibold">{featured.title} <span className="font-normal tabular-nums text-[#cce3d9]">· {featured.start}–{endLabel(featured)}</span></p>
          </div>
        </div>
      )}
    </section>
  );
}

export function RoutineHistory({ routine, now, todayCompleted }: { routine: Routine; now: Date | null; todayCompleted: number }) {
  const days = now ? Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - index));
    const key = localDateKey(date);
    return { date, key, today: index === 6, count: index === 6 ? todayCompleted : new Set(routine.days[key]?.completed).size };
  }) : [];
  const daysWithCheckmarks = days.filter(({ count }) => count > 0).length;

  return (
    <section aria-labelledby="routine-history-heading" className="min-w-0 rounded-3xl border border-surfaceBorder bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 lg:block">
        <h2 id="routine-history-heading" className="flex items-center gap-2 font-heading text-base font-bold sm:text-lg"><CalendarDays className="h-4 w-4 shrink-0 text-primaryText" aria-hidden="true" /> Last 7 days</h2>
        <p className="text-xs text-foreground/75 lg:mt-1 lg:text-sm">{now ? `${daysWithCheckmarks} of 7 days with checkmarks` : "Loading your checkmarks…"}</p>
      </div>
      {now && <ul className="mt-3 grid grid-cols-7 gap-1 sm:mt-4">
        {days.map(({ date, key, today, count }) => (
          <li key={key} className="flex min-w-0 flex-col items-center gap-1 text-center" aria-current={today ? "date" : undefined}>
            <span className="sr-only">{date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}{today ? " (today)" : ""}. {count} {count === 1 ? "checkmark" : "checkmarks"}.</span>
            <span aria-hidden="true" className="text-xs text-foreground/75">{date.toLocaleDateString(undefined, { weekday: "narrow" })}</span>
            <span aria-hidden="true" className={`grid h-7 min-w-7 place-items-center rounded-full border px-1 text-xs font-bold tabular-nums ${today ? "border-primaryText" : "border-transparent"} ${count ? styles.active : "text-foreground/70"}`}>
              {count || "–"}
            </span>
          </li>
        ))}
      </ul>}
      <p className="mt-3 border-t border-surfaceBorder pt-2 text-xs text-foreground/75 lg:mt-4 lg:pt-3">Progress is saved on this device.</p>
    </section>
  );
}
