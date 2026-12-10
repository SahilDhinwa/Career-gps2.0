import type { Activity } from "./routine";

type StarterActivity = Activity & { label: string; cue: string };

export const STARTER_DAY = [
  {
    id: "morning",
    label: "Morning",
    cue: "After your first meal",
    title: "Plan one thing for today",
    note: "Write down one thing you want to make time for today.",
    period: "dinacharya",
    start: "08:00",
    duration: 5,
  },
  {
    id: "midday",
    label: "Midday",
    cue: "Around the middle of your day",
    title: "Make time for a meal break",
    note: "Pick a time when you can pause work or study and have a meal.",
    period: "daywork",
    start: "12:30",
    duration: 20,
  },
  {
    id: "evening",
    label: "Evening",
    cue: "After your last regular task",
    title: "Get one thing ready for tomorrow",
    note: "Set out something you need or write down where you want to start.",
    period: "ratricharya",
    start: "20:30",
    duration: 5,
  },
] as const satisfies readonly StarterActivity[];

export function findStarterActivity(id: string | null) {
  return STARTER_DAY.find((activity) => activity.id === id);
}
