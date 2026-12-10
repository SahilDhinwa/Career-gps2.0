"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight, Bell, BookOpen, CalendarDays, Clock3, ListChecks, Moon, Plus, Sun, Timer, Volume2,
} from "lucide-react";
import {
  CLASSICAL_ACTIVITIES, EMPTY_DAY, PERIODS, ROUTINE_KEY, dueActivities, endLabel, getDoshaPeriod,
  loadRoutine, localDateKey, newRoutine, scheduledActivities, timeMinutes, withDay,
  type Activity, type Period, type Routine,
} from "./routine";
import { RoutineHistory, TodayOverview } from "./PlannerOverview";
import { findStarterActivity } from "./starter-day";
import styles from "./planner.module.css";

const SECTION_LINKS = [
  { href: "#today", label: "Today", icon: ListChecks },
  { href: "#add-activity", label: "Plan", icon: CalendarDays },
  { href: "#reminders", label: "Reminders", icon: Bell },
  { href: "#study-guide", label: "Guide", icon: BookOpen },
] as const;

const FILTERS = [{ id: "all" as const, label: "All day" }, ...PERIODS];
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryText";
const button = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold ${focusRing}`;
const primaryButton = `${button} bg-primary text-white hover:bg-primaryHover disabled:opacity-50`;
const outlineButton = `${button} border border-surfaceBorder bg-surface hover:border-primaryText disabled:opacity-50`;
const field = `min-h-11 w-full rounded-lg border border-surfaceBorder bg-background px-3 text-foreground ${focusRing}`;
type NoticeArea = "plan" | "activity" | "reminders";

const PLANNER_LOCATION_CHANGE = "atreya:planner-location-change";

function subscribeToPlannerLocation(refresh: () => void) {
  const events = ["hashchange", "popstate", PLANNER_LOCATION_CHANGE];
  events.forEach((event) => window.addEventListener(event, refresh));
  return () => events.forEach((event) => window.removeEventListener(event, refresh));
}

function getPlannerLocation() {
  return window.location.search + window.location.hash;
}

export default function DinacharyaPage() {
  const [routine, setRoutine] = useState(newRoutine);
  const [now, setNow] = useState<Date | null>(null);
  const [filter, setFilter] = useState<Period | "all">("all");
  const [recurringOnly, setRecurringOnly] = useState(false);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [feedback, setFeedback] = useState<{ area: NoticeArea; text: string } | null>(null);
  const [storageIssue, setStorageIssue] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const plannerLocation = useSyncExternalStore(subscribeToPlannerLocation, getPlannerLocation, () => "#today");
  const [query, fragment] = plannerLocation.split("#", 2);
  const screen = SECTION_LINKS.find(({ href }) => href === `#${fragment}`)?.href ?? "#today";
  const example = findStarterActivity(new URLSearchParams(query).get("example"));
  const draft = editing ?? example;
  const lastScreen = useRef(screen);
  const workspaceHeader = useRef<HTMLElement>(null);
  const titleField = useRef<HTMLInputElement>(null);
  const audio = useRef<AudioContext | null>(null);

  const date = now ? localDateKey(now) : "";
  const day = routine.days[date] ?? EMPTY_DAY;
  const activities = scheduledActivities(routine, date);
  const checkedIds = new Set(day.completed);
  const completed = activities.filter(({ id }) => checkedIds.has(id)).length;
  const dosha = now ? getDoshaPeriod(now) : null;
  const recurringIds = new Set([...CLASSICAL_ACTIVITIES, ...routine.recurring].map(({ id }) => id));

  useEffect(() => {
    if (screen !== lastScreen.current) workspaceHeader.current?.scrollIntoView({ block: "start" });
    lastScreen.current = screen;
  }, [screen]);

  useEffect(() => {
    if (editing && screen === "#add-activity") titleField.current?.focus({ preventScroll: true });
  }, [editing, screen]);

  function update(change: (latest: Routine, date: string) => Routine) {
    const currentTime = new Date();
    const currentDate = localDateKey(currentTime);
    let latest = routine;
    try {
      latest = loadRoutine(localStorage, currentTime);
    } catch {
      setStorageIssue(true);
    }
    const next = change(latest, currentDate);
    try {
      localStorage.setItem(ROUTINE_KEY, JSON.stringify(next));
    } catch {
      setStorageIssue(true);
    }
    setRoutine(next);
    setNow(currentTime);
  }

  async function unlockSound() {
    if (!window.AudioContext) return false;
    try {
      audio.current ??= new AudioContext();
      if (audio.current.state !== "running") await audio.current.resume();
      return true;
    } catch {
      return false;
    }
  }

  function chime() {
    const context = audio.current;
    if (!context || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.frequency.value = 523;
    const time = context.currentTime;
    volume.gain.setValueAtTime(0.12, time);
    volume.gain.exponentialRampToValueAtTime(0.001, time + 0.45);
    oscillator.connect(volume);
    volume.connect(context.destination);
    oscillator.start();
    oscillator.stop(time + 0.45);
  }

  function showNotification(message: string) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try {
      new Notification("ATREYA Med • Daily routine", { body: message, tag: "atreya-routine" });
    } catch {
      // The on-page reminder remains available on mobile browsers.
    }
  }

  const activateSound = useEffectEvent(() => {
    if (routine.sound) void unlockSound();
  });

  const tick = useEffectEvent(() => {
    const current = new Date();
    setNow(current);
    try {
      const latest = loadRoutine(localStorage, current);
      const serialized = JSON.stringify(latest);
      if (localStorage.getItem(ROUTINE_KEY) !== serialized) localStorage.setItem(ROUTINE_KEY, serialized);
      setRoutine(latest);
      if (!latest.reminders) return;

      const previous = new Date(current);
      previous.setDate(previous.getDate() - 1);
      const todayDue = dueActivities(latest, current, current);
      const overnightDue = dueActivities(latest, current, previous)
        .filter((task) => timeMinutes(task.start) + task.duration >= 1440);
      const count = todayDue.length + overnightDue.length;
      if (!count) return;

      let next = latest;
      for (const [planDate, due] of [[current, todayDue], [previous, overnightDue]] as const) {
        if (!due.length) continue;
        const dayKey = localDateKey(planDate);
        const plan = latest.days[dayKey] ?? EMPTY_DAY;
        next = withDay(next, dayKey, { ...plan, reminded: [...plan.reminded, ...due.map(({ id }) => id)] });
      }
      localStorage.setItem(ROUTINE_KEY, JSON.stringify(next));
      setRoutine(next);
      const message = count === 1
        ? `${(todayDue[0] ?? overnightDue[0]).title} is still open.`
        : `${count} activities are past their planned time.`;
      setFeedback({ area: "plan", text: message });
      showNotification(message);
      if (next.sound) chime();
    } catch {
      setStorageIssue(true);
    }
  });

  useEffect(() => {
    const sync = () => tick();
    const onInteraction = () => activateSound();
    const onStorage = (event: StorageEvent) => {
      if (event.key === ROUTINE_KEY || event.key === null) sync();
    };
    sync();
    const timer = window.setInterval(sync, 20_000);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", sync);
    window.addEventListener("pointerup", onInteraction);
    window.addEventListener("keydown", onInteraction);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pointerup", onInteraction);
      window.removeEventListener("keydown", onInteraction);
      void audio.current?.close();
      audio.current = null;
    };
  }, []);

  function toggleComplete(id: string) {
    update((latest, dateKey) => {
      const plan = latest.days[dateKey] ?? EMPTY_DAY;
      const checked = plan.completed.includes(id);
      return withDay(latest, dateKey, {
        ...plan,
        completed: checked ? plan.completed.filter((value) => value !== id) : [...plan.completed, id],
      });
    });
  }

  function saveActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
      titleField.current?.setCustomValidity("Enter an activity name.");
      titleField.current?.reportValidity();
      return;
    }
    const start = String(formData.get("start") ?? "");
    const duration = Number(formData.get("duration"));
    const period = PERIODS.find(({ id }) => id === formData.get("period"))?.id;
    if (!period || !/^([01]\d|2[0-3]):[0-5]\d$/.test(start) || !Number.isInteger(duration)
      || duration < 1 || duration > 720) return;
    const activity: Activity = {
      id: editing?.id ?? `custom-${crypto.randomUUID()}`, title, start, duration, period,
      note: String(formData.get("note") ?? "").trim(),
    };
    const repeat = formData.get("repeat") === "daily";
    update((latest, dateKey) => {
      const plan = latest.days[dateKey] ?? EMPTY_DAY;
      const next = { ...latest, recurring: latest.recurring.filter(({ id }) => id !== activity.id) };
      const today = plan.activities.filter(({ id }) => id !== activity.id);
      if (repeat) next.recurring.push(activity);
      else today.push(activity);
      return withDay(next, dateKey, {
        ...plan, activities: today, reminded: plan.reminded.filter((id) => id !== activity.id),
      });
    });
    setFeedback({ area: "activity", text: `${title} ${editing ? "updated" : "added"}.` });
    setEditing(null);
    setFilter("all");
    setRecurringOnly(false);
    clearStarterExample();
    form.reset();
  }

  function clearStarterExample() {
    if (!example) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("example");
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(PLANNER_LOCATION_CHANGE));
  }

  function editActivity(activity: Activity) {
    setEditing(activity);
    if (screen === "#add-activity") workspaceHeader.current?.scrollIntoView({ block: "start" });
    location.hash = "add-activity";
  }

  function removeActivity(id: string) {
    update((latest, dateKey) => {
      const plan = latest.days[dateKey] ?? EMPTY_DAY;
      return withDay({ ...latest, recurring: latest.recurring.filter((item) => item.id !== id) }, dateKey, {
        ...plan, activities: plan.activities.filter((item) => item.id !== id),
        completed: plan.completed.filter((item) => item !== id),
        reminded: plan.reminded.filter((item) => item !== id),
      });
    });
    if (editing?.id === id) setEditing(null);
    setFeedback({ area: "plan", text: "Activity removed." });
  }

  async function toggleReminders() {
    const enabled = !routine.reminders;
    if (enabled && "Notification" in window && Notification.permission === "default") {
      try { await Notification.requestPermission(); } catch { /* On-page reminders still work. */ }
    }
    if (enabled && routine.sound) await unlockSound();
    update((latest) => ({ ...latest, reminders: enabled }));
    setFeedback({ area: "reminders", text: enabled ? "Reminders are on while this page is open." : "Reminders turned off." });
  }

  async function testReminder() {
    const message = "This is a test reminder from your daily plan.";
    if (routine.sound && await unlockSound()) chime();
    showNotification(message);
    setFeedback({ area: "reminders", text: message });
  }

  function notice(area: NoticeArea) {
    const text = feedback?.area === area ? feedback.text : "";
    return <p role="status" className={text ? "mt-3 rounded-lg border border-surfaceBorder bg-background p-3 text-sm" : "sr-only"}>{text}</p>;
  }

  return (
    <div className={`${styles.workspace} mx-auto grid w-full max-w-[78rem] gap-4 px-4 pb-24 pt-5 sm:gap-5 sm:px-6 sm:pt-8 lg:grid-cols-[10.5rem_minmax(0,1fr)] lg:items-start lg:gap-7 lg:pb-12`}>
      <nav aria-label="Dinacharya sections" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t border-surfaceBorder bg-surface px-2 pt-1.5 pb-[calc(.375rem+env(safe-area-inset-bottom,0px))] shadow-[0_-4px_20px_#0000000e] lg:sticky lg:top-24 lg:grid-cols-1 lg:rounded-2xl lg:border lg:p-2 lg:shadow-none">
        {SECTION_LINKS.map(({ href, label, icon: Icon }) => {
          const active = screen === href;
          return (
            <a key={href} href={href} aria-current={active ? "page" : undefined}
              className={`flex min-h-[3.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-xs font-semibold lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm ${focusRing} ${active ? styles.active : "text-foreground/75 hover:bg-foreground/5 hover:text-foreground"}`}>
              <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden="true" />
              {label}
            </a>
          );
        })}
      </nav>

      <div className="min-w-0 space-y-4 sm:space-y-5">
        <header id={screen === "#today" ? "today" : undefined} ref={workspaceHeader} className="flex scroll-mt-20 flex-wrap items-end justify-between gap-3 px-0.5">
          <div className="min-w-0">
            {now && <p className="mb-1.5 text-sm font-semibold text-primaryText"><time dateTime={date}>{now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</time></p>}
            <h1 className={`${styles.title} font-bold leading-tight tracking-tight`}>Dinacharya planner</h1>
          </div>
          {screen === "#today" && <a href="#add-activity" className={`${primaryButton} hidden sm:inline-flex`}><Plus size={16} aria-hidden="true" /> Add activity</a>}
        </header>

        {storageIssue && <p role="alert" className="rounded-xl border border-surfaceBorder bg-surface p-3 text-sm">Browser storage is unavailable. Keep this page open to retain your current changes.</p>}
        {notice("plan")}

        {screen === "#today" && <>
          <div className="grid gap-3 min-[850px]:grid-cols-[minmax(0,1fr)_minmax(15rem,.52fr)] sm:gap-4">
            <TodayOverview activities={activities} checked={checkedIds} now={now} />
            <RoutineHistory routine={routine} now={now} todayCompleted={completed} />
          </div>
          <div>
            <section aria-labelledby="plan-heading" className="site-panel min-w-0 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="plan-heading" className="font-heading text-xl font-bold sm:text-2xl">Today’s plan</h2>
                <a href="#add-activity" className={`${outlineButton} sm:hidden`}><Plus size={15} aria-hidden="true" /> Add activity</a>
              </div>
              <div aria-label="Filter by time of day" role="group" className="mt-4 grid grid-cols-4 gap-1 rounded-xl border border-surfaceBorder bg-background p-1">
                {FILTERS.map(({ id, label }) => (
                  <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
                    className={`min-h-11 rounded-lg px-1 text-xs font-bold sm:text-sm ${focusRing} ${filter === id ? styles.active : "text-foreground/75 hover:bg-surface hover:text-foreground"}`}>{label}</button>
                ))}
              </div>
              <label className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={recurringOnly} onChange={(event) => setRecurringOnly(event.target.checked)} className="size-4 accent-primary" />
                Show daily activities only
              </label>
              {PERIODS.filter(({ id }) => filter === "all" || filter === id).map(({ id, label, classical }) => {
                const tasks = activities.filter((task) => task.period === id && (!recurringOnly || recurringIds.has(task.id)));
                const Icon = id === "ratricharya" ? Moon : id === "daywork" ? Clock3 : Sun;
                return (
                  <div key={id} className="mt-5 border-l-2 border-surfaceBorder pl-3 sm:pl-4">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <h3 className="flex flex-wrap items-center gap-2 font-heading text-lg font-bold">
                        <Icon size={18} aria-hidden="true" className="text-primaryText" /> {label}
                        {classical && <span className="text-sm font-medium text-foreground/70">{classical}</span>}
                      </h3>
                      {tasks.length > 0 && <p className="text-xs font-medium tabular-nums text-foreground/75">{tasks.filter(({ id }) => checkedIds.has(id)).length} of {tasks.length} done</p>}
                    </div>
                    {tasks.length === 0 ? <p className="mt-2 text-sm text-foreground/70">No activities here. <a href="#add-activity" className="font-bold underline">Add an activity</a>.</p> : (
                      <ul className="mt-3 space-y-2">
                        {tasks.map((activity) => {
                          const classical = CLASSICAL_ACTIVITIES.find(({ id }) => id === activity.id);
                          const checked = checkedIds.has(activity.id);
                          return (
                            <li key={activity.id} id={activity.id} className={`scroll-mt-28 rounded-xl border border-surfaceBorder px-3 pb-1 motion-safe:transition-colors sm:px-4 ${checked ? styles.checked : "bg-background/70"}`}>
                              <label className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
                                <input type="checkbox" checked={checked} onChange={() => toggleComplete(activity.id)}
                                  className="size-5 shrink-0 accent-primary" />
                                <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                                  <span className="block break-words text-sm font-bold">{activity.title}</span>
                                  <span className="block shrink-0 text-xs text-foreground/70 tabular-nums">
                                    {activity.start}–{endLabel(activity)}{!classical && (recurringIds.has(activity.id) ? " · Every day" : " · Today only")}
                                  </span>
                                </span>
                              </label>
                              {classical ? (
                                <details className="ml-8 pb-2 text-sm">
                                  <summary className={`w-fit cursor-pointer rounded font-semibold text-primaryText ${focusRing}`}>{classical.term}</summary>
                                  <p lang="sa" className="mt-2 font-medium">{classical.sanskrit}</p>
                                  <p className="mt-1 text-foreground/75">{classical.note}</p>
                                  <p className="mt-1 text-xs text-foreground/70">{classical.source}</p>
                                </details>
                              ) : (
                                <div className="ml-8 pb-1">
                                  {activity.note && <p className="break-words text-sm text-foreground/75">{activity.note}</p>}
                                  <div className="flex flex-wrap gap-1">
                                    <button type="button" onClick={() => editActivity(activity)} aria-label={`Edit ${activity.title}`} className={`${button} px-2 text-primaryText`}>Edit</button>
                                    <button type="button" onClick={() => removeActivity(activity.id)} aria-label={`Remove ${activity.title}`} className={`${button} px-2 text-foreground/75`}>Remove</button>
                                  </div>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
              <div className="mt-6 border-t border-surfaceBorder pt-3">
                {resetOpen ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm">Clear today’s checkmarks?</p>
                    <button type="button" className={outlineButton} onClick={() => {
                      update((latest, dateKey) => {
                        const plan = latest.days[dateKey] ?? EMPTY_DAY;
                        return withDay(latest, dateKey, { ...plan, completed: [] });
                      });
                      setResetOpen(false);
                      setFeedback({ area: "plan", text: "Today’s checkmarks cleared." });
                    }}>Clear checkmarks</button>
                    <button type="button" className={button} onClick={() => setResetOpen(false)}>Cancel</button>
                  </div>
                ) : <button type="button" className={button} disabled={!completed} onClick={() => setResetOpen(true)}>Reset today’s checkmarks</button>}
              </div>
            </section>
          </div>
        </>}

        {screen === "#add-activity" && (
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <section id="add-activity" aria-labelledby="activity-heading" className="site-panel min-w-0 scroll-mt-24 p-4 sm:p-6">
              <h2 id="activity-heading" className="font-heading text-2xl font-bold">{editing ? "Edit activity" : "Add an activity"}</h2>
              <p className="mt-2 text-sm text-foreground/75">Schedule an activity for today or add it to your everyday routine.</p>
              {example && !editing && (
                <p className="mt-3 rounded-lg border border-surfaceBorder bg-background p-3 text-sm text-foreground/85">
                  This example fills in the form. Edit the details to fit your day, then select Add to plan.
                </p>
              )}
              <form key={editing?.id ?? example?.id ?? "new"} onSubmit={saveActivity} className="mt-4 grid gap-4">
                <label className="grid gap-1.5 text-sm font-semibold">Activity name
                  <input ref={titleField} className={field} name="title" placeholder="e.g. Evening walk or exam revision"
                    defaultValue={draft?.title} maxLength={100} required
                    onInput={(event) => event.currentTarget.setCustomValidity("")} />
                </label>
                <label className="grid gap-1.5 text-sm font-semibold">Note (optional)
                  <input name="note" className={field} defaultValue={draft?.note} maxLength={200} />
                </label>
                <div className="grid gap-3 min-[380px]:grid-cols-2">
                  <label className="grid min-w-0 gap-1.5 text-sm font-semibold">Start time
                    <input type="time" name="start" className={field} defaultValue={draft?.start ?? "14:00"} required />
                  </label>
                  <label className="grid gap-1.5 text-sm font-semibold">Duration (minutes)
                    <input type="number" name="duration" className={field} defaultValue={draft?.duration ?? 30} min={1} max={720} required />
                  </label>
                </div>
                <div className="grid gap-3 min-[380px]:grid-cols-2">
                  <label className="grid gap-1.5 text-sm font-semibold">Time of day
                    <select name="period" className={field} defaultValue={draft?.period ?? "daywork"}>
                      {PERIODS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                    </select>
                  </label>
                  <label className="grid gap-1.5 text-sm font-semibold">Repeats
                    <select name="repeat" className={field} defaultValue={editing && recurringIds.has(editing.id) ? "daily" : "today"}>
                      <option value="today">Today only</option>
                      <option value="daily">Every day</option>
                    </select>
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className={primaryButton}>{editing ? "Save changes" : "Add to plan"}</button>
                  {editing && <button type="button" className={outlineButton} onClick={() => setEditing(null)}>Cancel edit</button>}
                  {example && !editing && <button type="button" className={outlineButton} onClick={clearStarterExample}>Clear example</button>}
                </div>
              </form>
              {notice("activity")}
            </section>
            <section aria-labelledby="custom-activities-heading" className="site-panel min-w-0 p-4 sm:p-5">
              <h2 id="custom-activities-heading" className="font-heading text-lg font-bold">Your activities</h2>
              {([ ["Every day", routine.recurring], ["Today only", day.activities] ] as const).map(([label, items]) => (
                <div key={label} className="mt-4 border-t border-surfaceBorder pt-3">
                  <h3 className="text-sm font-bold text-primaryText">{label}</h3>
                  {items.length === 0 ? <p className="mt-2 text-sm text-foreground/75">No activities scheduled.</p> : (
                    <ul className="mt-2 divide-y divide-surfaceBorder">
                      {[...items].sort((a, b) => a.start.localeCompare(b.start)).map((activity) => (
                        <li key={activity.id} className="flex flex-wrap items-center justify-between gap-x-2 py-1.5">
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-semibold">{activity.title}</p>
                            <p className="text-xs tabular-nums text-foreground/75">{activity.start}–{endLabel(activity)}</p>
                          </div>
                          <button type="button" onClick={() => editActivity(activity)} aria-label={`Edit ${activity.title}`} className={`${button} px-2 text-primaryText`}>Edit</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          </div>
        )}

        {screen === "#reminders" && (
          <section id="reminders" aria-labelledby="reminder-heading" className="site-panel max-w-2xl scroll-mt-24 p-4 sm:p-6">
            <h2 id="reminder-heading" className="flex items-center gap-2 font-heading text-xl font-bold"><Bell size={20} aria-hidden="true" /> Reminders</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/75">Get a reminder if an activity is still unchecked after its planned time. Keep this page open for reminders.</p>
            <div className="mt-4 grid max-w-xs justify-items-start gap-2">
              <button type="button" aria-pressed={routine.reminders} className={outlineButton} onClick={() => void toggleReminders()}>
                {routine.reminders ? "Turn reminders off" : "Turn reminders on"}
              </button>
              <label className="inline-flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-primary" checked={routine.sound} onChange={(event) => {
                  const sound = event.target.checked;
                  if (sound) void unlockSound();
                  update((latest) => ({ ...latest, sound }));
                }} />
                <Volume2 size={16} aria-hidden="true" /> Play a chime
              </label>
              <button type="button" className={outlineButton} onClick={() => void testReminder()}>Send a test reminder</button>
            </div>
            {notice("reminders")}
          </section>

        )}

        {screen === "#study-guide" && (
          <section id="study-guide" aria-labelledby="study-heading" className="site-panel max-w-2xl scroll-mt-24 p-4 sm:p-6">
            <h2 id="study-heading" className="flex items-center gap-2 font-heading text-xl font-bold"><BookOpen size={20} aria-hidden="true" /> Study guide</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/75">Open the Sanskrit terms in the plan for classical references. The times are examples for planning. The material is for study.</p>
            <div className="mt-4 rounded-xl border border-surfaceBorder bg-background p-3">
              <p className="flex items-center gap-2 text-sm font-bold"><Timer size={16} aria-hidden="true" /> Traditional dosha clock</p>
              <p className="mt-1 text-sm text-foreground/75">{dosha ? `${dosha.label} period · ${dosha.range} local time` : "Uses the time on this device."}</p>
              {now && <p className="mt-1 text-xs text-foreground/70">Current time {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</p>}
              <p className="mt-1 text-xs text-foreground/70">A traditional way to study the division of the day.</p>
            </div>
            <ul className="mt-3">
              <li><Link href="/short-notes/swasth-vritta/paper-1/chapter-2" className={`${button} px-0 text-primaryText`}>Read the BAMS Dinacharya notes <ArrowRight size={15} aria-hidden="true" /></Link></li>
              <li><Link href="/atreya/ayurveda-basics" className={`${button} px-0 text-primaryText`}>Learn the three doshas <ArrowRight size={15} aria-hidden="true" /></Link></li>
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
