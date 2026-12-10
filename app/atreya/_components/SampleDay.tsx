"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Moon, Sun, Sunrise } from "lucide-react";
import { STARTER_DAY } from "../../dinacharya/starter-day";
import styles from "../global-hub.module.css";

const icons = { morning: Sunrise, midday: Sun, evening: Moon };

export default function SampleDay() {
  const [selected, select] = useState<(typeof STARTER_DAY)[number]>(STARTER_DAY[0]);

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(12rem,1fr)_minmax(0,2fr)]">
      <fieldset className="min-w-0">
        <legend className="sr-only">Choose a part of the day</legend>
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
          {STARTER_DAY.map((activity) => {
            const Icon = icons[activity.id];
            return (
              <label key={activity.id} className={styles.sampleChoice}>
                <input type="radio" name="sample-day-period" value={activity.id} checked={selected.id === activity.id} onChange={() => select(activity)} />
                <span><Icon size={18} aria-hidden="true" /> {activity.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className={styles.panel}>
        <div aria-live="polite" aria-atomic="true">
          <p className={styles.label + " mb-2"}>{selected.cue}</p>
          <h3 className="text-2xl sm:text-3xl">{selected.title}</h3>
          <p className="mt-2 text-[var(--hub-muted)]">{selected.note}</p>
        </div>
        <Link
          href={{ pathname: "/dinacharya", query: { example: selected.id }, hash: "add-activity" }}
          className={styles.action + " mt-5"}
        >
          Try this in my planner <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
        </Link>
        <p className="mt-3 text-sm text-[var(--hub-muted)]">You can change the example before adding it to your plan.</p>
      </div>
    </div>
  );
}
