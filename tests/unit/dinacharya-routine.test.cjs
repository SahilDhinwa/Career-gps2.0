const test = require("node:test");
const assert = require("node:assert/strict");
const { dueActivities, endLabel, loadRoutine, localDateKey, ROUTINE_KEY, scheduledActivities } = require("../../app/dinacharya/routine.ts");

function memoryStorage() {
  const state = new Map();
  return {
    getItem: (key) => state.get(key) ?? null,
    setItem: (key, value) => state.set(key, value),
    save: (key, value) => state.set(key, JSON.stringify(value)),
  };
}

test("both old planners import into a single local plan without resurrecting removed items", () => {
  const storage = memoryStorage();
  const date = new Date(2026, 5, 16, 0, 30);
  const utc = date.toISOString().slice(0, 10);
  const local = localDateKey(date);
  const activity = { id: "custom-rounds", title: "OPD rounds", category: "daywork", startTime: "12:30", durationHrs: 1 };
  const temporary = { ...activity, id: "custom-revision", title: "Exam revision" };
  storage.save("atreya-neu-permanent-tasks", [activity]);
  storage.save(`atreya-neu-temp-tasks-${utc}`, [temporary, activity]);
  storage.save(`atreya-neu-done-${utc}`, ["dantadhavana-nasya", "laghu-ratri-bhojana"]);
  storage.save(`atreya-dinacharya-${utc}`, ["brahma-muhurta", "laghu-ratri-bhojana"]);
  storage.save(`atreya-neu-notified-${utc}`, ["padabhyanga-nidra"]);

  const merged = loadRoutine(storage, date);
  assert.deepEqual(merged.days[local].completed, [
    "brahma-muhurta", "laghu-ratri-bhojana", "dantadhavana-jihwa", "anjana-nasya-gandusha", "shatapada-gamana",
  ]);
  assert.deepEqual(merged.days[local].reminded, ["padabhyanga-rasayana", "kala-nidra"]);
  assert.equal(merged.days[local].activities.length, 1);
  assert.ok(scheduledActivities(merged, local).some(({ title }) => title === "OPD rounds"));

  merged.recurring = merged.recurring.filter(({ id }) => id !== activity.id);
  merged.days[local].activities = [];
  storage.save(ROUTINE_KEY, merged);
  const saved = loadRoutine(storage, date);
  assert.equal(saved.days[local].activities.length, 0);
  assert.equal(saved.recurring.some(({ id }) => id === activity.id), false);
});

test("late activities become overdue after their scheduled end even across local midnight", () => {
  const storage = memoryStorage();
  const startDate = new Date(2026, 5, 16, 23, 50);
  const dateKey = localDateKey(startDate);
  const routine = loadRoutine(storage, startDate);
  const activity = { id: "custom-late", title: "Night shift notes", period: "ratricharya", start: "23:50", duration: 30, note: "" };
  routine.days[dateKey].activities.push(activity);
  assert.equal(endLabel(activity), "00:20 next day");
  assert.equal(dueActivities(routine, new Date(2026, 5, 17, 0, 19), startDate).some(({ id }) => id === activity.id), false);
  assert.equal(dueActivities(routine, new Date(2026, 5, 17, 0, 20), startDate).some(({ id }) => id === activity.id), true);
  routine.days[dateKey].reminded.push(activity.id);
  assert.equal(dueActivities(routine, new Date(2026, 5, 17, 0, 21), startDate).some(({ id }) => id === activity.id), false);
});
