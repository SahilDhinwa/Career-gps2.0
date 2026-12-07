export type Period = "dinacharya" | "daywork" | "ratricharya";

export const PERIODS: { id: Period; label: string; classical?: string }[] = [
  { id: "dinacharya", label: "Morning", classical: "Dinacharya" },
  { id: "daywork", label: "Daytime" },
  { id: "ratricharya", label: "Evening", classical: "Ratricharya" },
];

export interface Activity {
  id: string;
  title: string;
  note: string;
  period: Period;
  start: string;
  duration: number;
}

type ClassicalActivity = Activity & { term: string; sanskrit: string; source: string };

export const CLASSICAL_ACTIVITIES: ClassicalActivity[] = [
  {
    id: "brahma-muhurta", title: "Wake before dawn", term: "Brahma Muhurta",
    sanskrit: "ब्राह्मे मुहूर्त उत्तिष्ठेत्", period: "dinacharya", start: "04:30", duration: 60,
    note: "The opening of the classical daily regimen describes waking before dawn. The time in this planner is an example.",
    source: "Ashtanga Hridaya, Sutrasthana 2",
  },
  {
    id: "ushapana-malotsarga", title: "Morning hydration and bathroom routine", term: "Ushapana and Malotsarga",
    sanskrit: "उषःपानम् एवं मलोत्सर्गः", period: "dinacharya", start: "05:30", duration: 30,
    note: "Ushapana means drinking water on waking. Malotsarga refers to elimination.",
    source: "Bhavaprakasha, Purvakhanda, Dinacharya",
  },
  {
    id: "dantadhavana-jihwa", title: "Morning oral care", term: "Dantadhavana and Jihwa Nirlekhana",
    sanskrit: "दन्तधावनम् एवं जिह्वानिर्लेखनम्", period: "dinacharya", start: "06:00", duration: 15,
    note: "The classical terms refer to cleaning the teeth and tongue.",
    source: "Charaka Samhita, Sutrasthana 5",
  },
  {
    id: "anjana-nasya-gandusha", title: "Read about Nasya and Gandusha", term: "Pratimarsha Nasya and Gandusha",
    sanskrit: "प्रतिमर्श नस्यं एवं गण्डूषधारणम्", period: "dinacharya", start: "06:15", duration: 15,
    note: "Nasya is a traditional nasal practice. Gandusha refers to holding a liquid in the mouth. This checklist item is for study.",
    source: "Charaka Samhita, Sutrasthana 5",
  },
  {
    id: "abhyanga-vyayama", title: "Movement and self-care", term: "Abhyanga and Vyayama",
    sanskrit: "अभ्यङ्गः एवं व्यायामः", period: "dinacharya", start: "06:30", duration: 45,
    note: "The classical chapter discusses oil massage and exercise, including circumstances when exercise is unsuitable.",
    source: "Ashtanga Hridaya, Sutrasthana 2",
  },
  {
    id: "udvartana-snana", title: "Bathe and get ready", term: "Udvartana and Snana",
    sanskrit: "उद्वर्तनम् एवं स्नानम्", period: "dinacharya", start: "07:15", duration: 30,
    note: "Snana means bathing. Udvartana refers to rubbing the body, traditionally with a prepared powder. The planner can also include morning reflection.",
    source: "Ashtanga Hridaya, Sutrasthana 2",
  },
  {
    id: "laghu-ratri-bhojana", title: "Evening meal", term: "Laghu Ratri Bhojana",
    sanskrit: "लघु रात्रिभोजनम्", period: "ratricharya", start: "18:30", duration: 60,
    note: "The evening routine describes a light meal.",
    source: "Ashtanga Hridaya, Sutrasthana 8, on food and meal quantity",
  },
  {
    id: "shatapada-gamana", title: "Gentle walk after dinner", term: "Shatapada Gamana",
    sanskrit: "भुक्त्वा शतपदं गच्छेत्", period: "ratricharya", start: "19:30", duration: 30,
    note: "Shatapada refers to the traditional description of walking a hundred steps.",
    source: "Bhavaprakasha, Purvakhanda, Ratricharya",
  },
  {
    id: "padabhyanga-rasayana", title: "Wind down before bed", term: "Padabhyanga",
    sanskrit: "पादाभ्यङ्गः", period: "ratricharya", start: "21:15", duration: 30,
    note: "Padabhyanga is the classical term for oil massage of the feet.",
    source: "Charaka Samhita, Sutrasthana 5",
  },
  {
    id: "kala-nidra", title: "Set aside time for sleep", term: "Kala Nidra",
    sanskrit: "कालनिद्रा", period: "ratricharya", start: "21:45", duration: 15,
    note: "Charaka discusses sleep and its place in daily life. This time is a planner example.",
    source: "Charaka Samhita, Sutrasthana 21",
  },
];

const STUDY_BLOCK: Activity = {
  id: "default-study-block", title: "BAMS study block", note: "A focused session for reading, revision, or MCQs.",
  period: "daywork", start: "14:00", duration: 120,
};

interface DayPlan {
  activities: Activity[];
  completed: string[];
  reminded: string[];
}

export interface Routine {
  recurring: Activity[];
  days: Record<string, DayPlan>;
  importedDates: string[];
  reminders: boolean;
  sound: boolean;
}

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;
export const ROUTINE_KEY = "atreya-routine-v1";
export const EMPTY_DAY: DayPlan = { activities: [], completed: [], reminded: [] };

export function localDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function timeMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function endLabel(activity: Activity): string {
  const minutes = timeMinutes(activity.start) + activity.duration;
  const end = `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return minutes >= 1440 ? `${end} next day` : end;
}

export function getDoshaPeriod(date: Date) {
  const hour = date.getHours();
  if (hour < 2 || hour >= 22) return { label: "Pitta", range: "22:00–02:00" };
  if (hour < 6) return { label: "Vata", range: "02:00–06:00" };
  if (hour < 10) return { label: "Kapha", range: "06:00–10:00" };
  if (hour < 14) return { label: "Pitta", range: "10:00–14:00" };
  if (hour < 18) return { label: "Vata", range: "14:00–18:00" };
  return { label: "Kapha", range: "18:00–22:00" };
}

export function withDay(routine: Routine, date: string, day: DayPlan): Routine {
  return { ...routine, days: { ...routine.days, [date]: day } };
}

export function scheduledActivities(routine: Routine, date: string) {
  return [...CLASSICAL_ACTIVITIES, ...routine.recurring, ...(routine.days[date] ?? EMPTY_DAY).activities]
    .sort((a, b) => timeMinutes(a.start) - timeMinutes(b.start));
}

export function dueActivities(routine: Routine, date: Date, planDate: Date) {
  const key = localDateKey(planDate);
  const day = routine.days[key] ?? EMPTY_DAY;
  return scheduledActivities(routine, key).filter((activity) => {
    if (day.completed.includes(activity.id) || day.reminded.includes(activity.id)) return false;
    const start = new Date(planDate);
    const minutes = timeMinutes(activity.start);
    start.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    return date.getTime() >= start.getTime() + activity.duration * 60_000;
  });
}

function read(storage: Storage, key: string): unknown {
  const raw = storage.getItem(key);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function readIds(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function readLegacyActivities(value: unknown): Activity[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item.id !== "string" || typeof item.title !== "string"
      || !PERIODS.some(({ id }) => id === item.category) || typeof item.startTime !== "string"
      || !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.startTime)) return [];
    const duration = Math.round(item.durationHrs * 60);
    if (!Number.isInteger(duration) || duration < 1 || duration >= 1440) return [];
    return [{
      id: item.id, title: item.title, note: typeof item.subtitle === "string" ? item.subtitle : "",
      period: item.category, start: item.startTime, duration,
    }];
  });
}

const OLD_ACTIVITY_IDS: Record<string, string[]> = {
  "dantadhavana-nasya": ["dantadhavana-jihwa", "anjana-nasya-gandusha"],
  "snana-sadvritta": ["udvartana-snana"],
  "laghu-ratri-bhojana": ["laghu-ratri-bhojana", "shatapada-gamana"],
  "padabhyanga-nidra": ["padabhyanga-rasayana", "kala-nidra"],
};

function importLegacyIds(value: unknown): string[] {
  return readIds(value).flatMap((id) => OLD_ACTIVITY_IDS[id] ?? [id]);
}

export function newRoutine(): Routine {
  return { recurring: [STUDY_BLOCK], days: {}, importedDates: [], reminders: false, sound: false };
}

export function loadRoutine(storage: Storage, date: Date): Routine {
  const candidate = read(storage, ROUTINE_KEY) as Routine | null;
  const saved = candidate && Array.isArray(candidate.recurring) && candidate.days
    && Array.isArray(candidate.importedDates) ? candidate : null;
  const legacyDate = date.toISOString().slice(0, 10);
  const localDate = localDateKey(date);
  if (saved?.importedDates?.includes(legacyDate)) return saved;

  const permanent = readLegacyActivities(read(storage, "atreya-neu-permanent-tasks"));
  const legacyToday = readLegacyActivities(read(storage, `atreya-neu-temp-tasks-${legacyDate}`));
  const current = saved ?? { ...newRoutine(), recurring: [STUDY_BLOCK, ...permanent.filter((task) => task.id !== STUDY_BLOCK.id)] };
  const day = current.days[localDate] ?? EMPTY_DAY;
  const seen = new Set([...current.recurring, ...day.activities].map(({ id }) => id));
  const completed = new Set([
    ...day.completed,
    ...readIds(read(storage, `atreya-dinacharya-${legacyDate}`)),
    ...importLegacyIds(read(storage, `atreya-neu-done-${legacyDate}`)),
  ]);
  const reminded = new Set([
    ...day.reminded,
    ...importLegacyIds(read(storage, `atreya-neu-notified-${legacyDate}`)),
  ]);
  const activities = [...day.activities];
  for (const activity of legacyToday) {
    if (seen.has(activity.id)) continue;
    seen.add(activity.id);
    activities.push(activity);
  }
  return withDay({ ...current, importedDates: [...current.importedDates, legacyDate] }, localDate, {
    activities,
    completed: Array.from(completed),
    reminded: Array.from(reminded),
  });
}
