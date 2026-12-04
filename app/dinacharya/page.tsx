"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  Bookmark,
  Check,
  ChevronRight,
  Clock,
  Moon,
  Pin,
  Plus,
  Power,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";

type TaskCategory = "dinacharya" | "daywork" | "ratricharya";
type NeuSurfaceMode = "dark-neu" | "light-neu";

interface ScheduleItem {
  id: string;
  category: TaskCategory;
  sanskrit?: string;
  title: string;
  subtitle: string;
  sutraRef?: string;
  doshaImpact?: string;
  startTime: string; // "HH:MM" 24-hr
  endTime: string; // "HH:MM" 24-hr
  durationHrs: number;
  isPermanent: boolean;
  isCustom?: boolean;
}

const CLASSICAL_PROTOCOLS: ScheduleItem[] = [
  // ================= PRATAH-KALA DINACHARYA (MORNING) =================
  {
    id: "brahma-muhurta",
    category: "dinacharya",
    sanskrit: "ब्राह्मे मुहूर्ते उत्तिष्ठेत्",
    title: "Brahma Muhurta Jagaranam",
    subtitle:
      "Synchronizes pineal-hypothalamic circadian rhythm after verifying complete digestion of the previous night's meal (Jirna-Nirupana).",
    sutraRef: "Ashtanga Hridaya Sutra 2/1",
    doshaImpact: "Vata Kala · Sattva Pradhana",
    startTime: "04:30",
    endTime: "05:30",
    durationHrs: 1,
    isPermanent: true,
  },
  {
    id: "ushapana-malotsarga",
    category: "dinacharya",
    sanskrit: "उषःपानं एवं मलोत्सर्गः",
    title: "Ushapana & Natural Vega Utsarga",
    subtitle:
      "Warm copper-vessel water stimulates the gastro-colic reflex and clears Koshtha Mala without straining.",
    sutraRef: "Bhavaprakasha Purvakhanda 5",
    doshaImpact: "Apana Vata Anulomana",
    startTime: "05:30",
    endTime: "06:00",
    durationHrs: 0.5,
    isPermanent: true,
  },
  {
    id: "dantadhavana-jihwa",
    category: "dinacharya",
    sanskrit: "दन्तधावनं एवं जिह्वानिर्लेखनम्",
    title: "Dantadhavana & Jihwa Nirlekhana",
    subtitle:
      "Tikta-Kashaya-Katu twigs and tongue scraping remove overnight oral biofilm (Jihwa-Mala) and awaken Bodhaka Kapha.",
    sutraRef: "Charaka Sutrasthana 5/71–75",
    doshaImpact: "Kapha-Ama Nirharana",
    startTime: "06:00",
    endTime: "06:15",
    durationHrs: 0.25,
    isPermanent: true,
  },
  {
    id: "anjana-nasya-gandusha",
    category: "dinacharya",
    sanskrit: "प्रतिमर्श नस्यं एवं गण्डूष धारणम्",
    title: "Pratimarsha Nasya & Oil Pulling",
    subtitle:
      "2 Bindu Anu Taila Nasya and Tilataila Gandusha strengthen cranial nerves, voice, TMJ, and cribriform mucosal immunity.",
    sutraRef: "Charaka Sutrasthana 5/56–80",
    doshaImpact: "Urdhwajatrugata Bala",
    startTime: "06:15",
    endTime: "06:30",
    durationHrs: 0.25,
    isPermanent: true,
  },
  {
    id: "abhyanga-vyayama",
    category: "dinacharya",
    sanskrit: "अभ्यङ्गः एवं अर्धशक्ति व्यायामः",
    title: "Abhyanga & Ardhashakti Vyayama",
    subtitle:
      "Warm oil massage (head, ears, soles) pacifies Vata; exercise up to forehead sweat (Ardhashakti) kindles Jatharagni.",
    sutraRef: "Ashtanga Hridaya Sutra 2/8–10",
    doshaImpact: "Vatahara · Kapha-Meda Kshaya",
    startTime: "06:30",
    endTime: "07:15",
    durationHrs: 0.75,
    isPermanent: true,
  },
  {
    id: "udvartana-snana",
    category: "dinacharya",
    sanskrit: "उद्वर्तनं एवं स्नानम्",
    title: "Udvartana & Therapeutic Snana",
    subtitle:
      "Lukewarm water on the body and room-temperature water on the head remove fatigue, sweat, and ignite digestive fire.",
    sutraRef: "Ashtanga Hridaya Sutra 2/15–18",
    doshaImpact: "Dipana · Ojas-Vardhana",
    startTime: "07:15",
    endTime: "07:45",
    durationHrs: 0.5,
    isPermanent: true,
  },

  // ================= SANDHYA & RATRICHARYA (EVENING / NIGHT) =================
  {
    id: "laghu-ratri-bhojana",
    category: "ratricharya",
    sanskrit: "लघु एवं हितकर रात्रिभोजनम्",
    title: "Laghu Ratri Bhojana (Early Light Dinner)",
    subtitle:
      "Consuming warm, light, non-curd food 3 hours before sleep prevents Srotorodha and nocturnal acid reflux.",
    sutraRef: "Ashtanga Hridaya Sutra 8/39",
    doshaImpact: "Prevents Kapha-Ama Sanchaya",
    startTime: "18:30",
    endTime: "19:30",
    durationHrs: 1,
    isPermanent: true,
  },
  {
    id: "shatapada-gamana",
    category: "ratricharya",
    sanskrit: "भुक्त्वा शतपदं गच्छेत्",
    title: "Shatapada Chankramana (100 Steps)",
    subtitle:
      "Gentle 100-pace stroll after dinner followed by Vamaparshwa Shayana (left-lateral rest) aids gastric emptying.",
    sutraRef: "Bhavaprakasha · Ratricharya",
    doshaImpact: "Samana Vata & Anna-Sanghata",
    startTime: "19:30",
    endTime: "20:00",
    durationHrs: 0.5,
    isPermanent: true,
  },
  {
    id: "padabhyanga-rasayana",
    category: "ratricharya",
    sanskrit: "पादाभ्यङ्गः एवं निशानैषधम्",
    title: "Padabhyanga & Night Triphala Sevana",
    subtitle:
      "Warm ghee or oil massage on the soles calms sciatic and vagal pathways, inducing deep physiological sleep.",
    sutraRef: "Charaka Sutrasthana 5/90–92",
    doshaImpact: "Chakshushya & Nidrajanana",
    startTime: "21:15",
    endTime: "21:45",
    durationHrs: 0.5,
    isPermanent: true,
  },
  {
    id: "kala-nidra",
    category: "ratricharya",
    sanskrit: "काले सात्म्यं निद्रासेवनम्",
    title: "Kapha-Kala Nidra (Sleep Before 10 PM)",
    subtitle:
      "Entering sleep before nocturnal Pitta Kala (10 PM–2 AM) prevents second-wind insomnia and supports tissue repair.",
    sutraRef: "Charaka Sutrasthana 21/35",
    doshaImpact: "Ojas & Dhatu Regeneration",
    startTime: "21:45",
    endTime: "22:00",
    durationHrs: 0.25,
    isPermanent: true,
  },
];

const INITIAL_CUSTOM_STUDY_BLOCK: ScheduleItem = {
  id: "custom-default-samhita-study",
  category: "daywork",
  sanskrit: "स्वाध्यायः",
  title: "2-Hr BAMS Samhita Study Block",
  subtitle:
    "Dedicated Aparahna Vata Kala deep-focus session for Shloka memorization, handwritten notes, and PYQ review.",
  doshaImpact: "Medha & Dharana Focus",
  startTime: "14:00",
  endTime: "16:00",
  durationHrs: 2,
  isPermanent: true,
  isCustom: true,
};

function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function format12Hour(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(":");
  let h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return timeStr;
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${mStr || "00"} ${ampm}`;
}

function computeEndTime(start: string, durationHrs: number): string {
  const totalMins =
    (timeToMinutes(start) + Math.round(durationHrs * 60)) % (24 * 60);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function getDoshaWindow(hour: number): {
  dosha: string;
  window: string;
  advice: string;
} {
  if (hour >= 6 && hour < 10) {
    return {
      dosha: "Pratah Kapha Kala",
      window: "06:00 AM – 10:00 AM",
      advice:
        "Kapha is dominant. Ideal window for Ardhashakti Vyayama, Udvartana, and Snana.",
    };
  }
  if (hour >= 10 && hour < 14) {
    return {
      dosha: "Madhyahna Pitta Kala",
      window: "10:00 AM – 02:00 PM",
      advice:
        "Jatharagni is at its zenith. Consume your primary wholesome meal (Shad-Rasa Ahara) now.",
    };
  }
  if (hour >= 14 && hour < 18) {
    return {
      dosha: "Aparahna Vata Kala",
      window: "02:00 PM – 06:00 PM",
      advice:
        "Vata governs neuro-cognitive agility. Best period for Samhita study, Shloka memorization, and clinical notes.",
    };
  }
  if (hour >= 18 && hour < 22) {
    return {
      dosha: "Sayahna Kapha Kala",
      window: "06:00 PM – 10:00 PM",
      advice:
        "Take Laghu Ratri Bhojana early, walk 100 steps, and wind down for Nidra before 10 PM.",
    };
  }
  if (hour >= 22 || hour < 2) {
    return {
      dosha: "Ratri Pitta Kala",
      window: "10:00 PM – 02:00 AM",
      advice:
        "Internal cellular Dhatvagni repair phase. Remain in deep Nidra to preserve Ojas.",
    };
  }
  return {
    dosha: "Ratri Vata & Brahma Muhurta",
    window: "02:00 AM – 06:00 AM",
    advice:
      "Prana and Sattva rise at Brahma Muhurta (4:30 AM). Awaken after verifying digestion.",
  };
}

function sendSafeBrowserNotification(title: string, body: string) {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted"
  ) {
    return;
  }

  try {
    new Notification(title, { body, icon: "/favicon.ico" });
  } catch {
    // Some mobile webviews require a ServiceWorker for Notification constructor
  }
}

export default function UnifiedDinacharyaDashboard() {
  const [surfaceMode, setSurfaceMode] = useState<NeuSurfaceMode>("dark-neu");
  const [todayKey, setTodayKey] = useState<string>("");

  // Schedule & Completion State
  const [customPermanentTasks, setCustomPermanentTasks] = useState<
    ScheduleItem[]
  >([]);
  const [todayTemporaryTasks, setTodayTemporaryTasks] = useState<
    ScheduleItem[]
  >([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [notifiedIds, setNotifiedIds] = useState<string[]>([]);

  // Physical Control Switches
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [soundChimeEnabled, setSoundChimeEnabled] = useState(true);
  const [showOnlyPermanent, setShowOnlyPermanent] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | TaskCategory>("all");

  // Custom Study & Routine Builder State
  const [newTitle, setNewTitle] = useState("");
  const [newNote, setNewNote] = useState("");
  const [newCategory, setNewCategory] = useState<TaskCategory>("daywork");
  const [newStartTime, setNewStartTime] = useState("16:00");
  const [newDurationHrs, setNewDurationHrs] = useState(2);
  const [newIsPermanent, setNewIsPermanent] = useState(true);

  // Live Chronobiology & Deadline State
  const [nowMinutes, setNowMinutes] = useState<number>(0);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>("");
  const [activeDoshaKala, setActiveDoshaKala] = useState(() =>
    getDoshaWindow(14)
  );
  const [latestAlertBanner, setLatestAlertBanner] = useState<string | null>(
    null
  );

  // 528Hz Solfeggio Chime for schedule alerts
  const playAlertChime = useCallback(() => {
    if (!soundChimeEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);
    } catch {
      // Ignore Web Audio restriction before user interaction
    }
  }, [soundChimeEnabled]);

  // 1. Hydrate local date, saved protocols, custom blocks, and preferences
  useEffect(() => {
    const localKey = getLocalDateKey(new Date());
    setTodayKey(localKey);

    try {
      const savedSurface = localStorage.getItem("atreya-dinacharya-surface");
      if (savedSurface === "dark-neu" || savedSurface === "light-neu") {
        setSurfaceMode(savedSurface);
      }

      const savedPermRaw = localStorage.getItem("atreya-dinacharya-perm-tasks");
      if (savedPermRaw === null) {
        // First-time load: seed the default 2-Hr BAMS Study Block cleanly
        const seeded = [INITIAL_CUSTOM_STUDY_BLOCK];
        setCustomPermanentTasks(seeded);
        localStorage.setItem(
          "atreya-dinacharya-perm-tasks",
          JSON.stringify(seeded)
        );
      } else {
        const parsed = JSON.parse(savedPermRaw);
        setCustomPermanentTasks(Array.isArray(parsed) ? parsed : []);
      }

      const savedTempRaw = localStorage.getItem(
        `atreya-dinacharya-temp-${localKey}`
      );
      if (savedTempRaw) {
        const parsed = JSON.parse(savedTempRaw);
        setTodayTemporaryTasks(Array.isArray(parsed) ? parsed : []);
      }

      // Migrate any existing checkmarks saved today under previous keys
      const savedDoneRaw =
        localStorage.getItem(`atreya-dinacharya-done-${localKey}`) ||
        localStorage.getItem(`atreya-dinacharya-${localKey}`) ||
        localStorage.getItem(`atreya-neu-done-${localKey}`);

      if (savedDoneRaw) {
        const parsed = JSON.parse(savedDoneRaw);
        setCompletedIds(Array.isArray(parsed) ? parsed : []);
      }

      const savedNotifiedRaw = localStorage.getItem(
        `atreya-dinacharya-notified-${localKey}`
      );
      if (savedNotifiedRaw) {
        const parsed = JSON.parse(savedNotifiedRaw);
        setNotifiedIds(Array.isArray(parsed) ? parsed : []);
      }
    } catch {
      setCustomPermanentTasks([INITIAL_CUSTOM_STUDY_BLOCK]);
    }

    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationsEnabled(Notification.permission === "granted");
    }
  }, []);

  // Combined chronologically sorted schedule
  const allScheduleItems = useMemo<ScheduleItem[]>(() => {
    return [
      ...CLASSICAL_PROTOCOLS,
      ...customPermanentTasks,
      ...todayTemporaryTasks,
    ].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [customPermanentTasks, todayTemporaryTasks]);

  // 2. Real-time Chronobiology Clock & Missed-Window Monitor
  useEffect(() => {
    if (!todayKey) return;

    const tick = () => {
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();

      setNowMinutes(mins);
      setCurrentTimeStr(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
      setActiveDoshaKala(getDoshaWindow(now.getHours()));

      const newlyMissed: ScheduleItem[] = [];

      for (const task of allScheduleItems) {
        const endMins = timeToMinutes(task.endTime);
        if (
          mins > endMins &&
          !completedIds.includes(task.id) &&
          !notifiedIds.includes(task.id)
        ) {
          newlyMissed.push(task);
        }
      }

      if (newlyMissed.length > 0) {
        const latest = newlyMissed[newlyMissed.length - 1];
        const msg =
          newlyMissed.length === 1
            ? `Missed Window (${format12Hour(latest.startTime)} – ${format12Hour(
                latest.endTime
              )}): "${latest.title}" is still pending.`
            : `${newlyMissed.length} scheduled blocks passed their time window (latest: "${latest.title}").`;

        setLatestAlertBanner(msg);
        playAlertChime();

        if (notificationsEnabled) {
          sendSafeBrowserNotification(
            "ATREYA Dinacharya · Schedule Alert",
            msg
          );
        }

        const updatedNotified = [
          ...notifiedIds,
          ...newlyMissed.map((t) => t.id),
        ];
        setNotifiedIds(updatedNotified);
        try {
          localStorage.setItem(
            `atreya-dinacharya-notified-${todayKey}`,
            JSON.stringify(updatedNotified)
          );
        } catch {
          // Ignore storage errors
        }
      }
    };

    tick();
    const interval = setInterval(tick, 20000);
    return () => clearInterval(interval);
  }, [
    todayKey,
    allScheduleItems,
    completedIds,
    notifiedIds,
    notificationsEnabled,
    playAlertChime,
  ]);

  const toggleSurfaceMode = () => {
    const next: NeuSurfaceMode =
      surfaceMode === "dark-neu" ? "light-neu" : "dark-neu";
    setSurfaceMode(next);
    try {
      localStorage.setItem("atreya-dinacharya-surface", next);
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setLatestAlertBanner(
        "Browser push notifications are not supported on this device. On-screen alerts remain active."
      );
      return;
    }

    if (Notification.permission === "granted") {
      const next = !notificationsEnabled;
      setNotificationsEnabled(next);
      if (next) {
        sendSafeBrowserNotification(
          "ATREYA Med · Alerts Active",
          "Missed Dinacharya & Study Block monitoring is active."
        );
      }
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setNotificationsEnabled(true);
        sendSafeBrowserNotification(
          "ATREYA Med · Alerts Enabled",
          "You will be alerted if any Dinacharya or study block misses its window."
        );
      } else {
        setLatestAlertBanner(
          "Notification permission blocked. Enable it in browser site settings for background alerts."
        );
      }
    } catch {
      setLatestAlertBanner("Could not request notification permissions.");
    }
  };

  const triggerTestAlert = () => {
    playAlertChime();
    const done = allScheduleItems.filter((i) =>
      completedIds.includes(i.id)
    ).length;
    const remaining = allScheduleItems.length - done;
    const msg = `Dinacharya Check: ${done}/${allScheduleItems.length} blocks completed (${remaining} remaining today).`;

    setLatestAlertBanner(msg);
    if (notificationsEnabled) {
      sendSafeBrowserNotification("ATREYA Dinacharya · Status Check", msg);
    }
  };

  const toggleComplete = (id: string) => {
    if (!todayKey) return;
    setCompletedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem(
          `atreya-dinacharya-done-${todayKey}`,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetToday = () => {
    if (!todayKey) return;
    setCompletedIds([]);
    setNotifiedIds([]);
    setLatestAlertBanner(null);
    try {
      localStorage.removeItem(`atreya-dinacharya-done-${todayKey}`);
      localStorage.removeItem(`atreya-dinacharya-notified-${todayKey}`);
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !todayKey) return;

    const endTime = computeEndTime(newStartTime, newDurationHrs);
    const newItem: ScheduleItem = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      title: newTitle.trim(),
      subtitle:
        newNote.trim() ||
        `${newDurationHrs} Hr dedicated ${
          newIsPermanent ? "permanent daily block" : "today-only to-do task"
        }.`,
      doshaImpact:
        newCategory === "daywork"
          ? "Deep Focus · Swadhyaya"
          : newCategory === "dinacharya"
          ? "Custom Pratah Regimen"
          : "Custom Ratri Regimen",
      startTime: newStartTime,
      endTime,
      durationHrs: newDurationHrs,
      isPermanent: newIsPermanent,
      isCustom: true,
    };

    if (newIsPermanent) {
      const updated = [...customPermanentTasks, newItem];
      setCustomPermanentTasks(updated);
      try {
        localStorage.setItem(
          "atreya-dinacharya-perm-tasks",
          JSON.stringify(updated)
        );
      } catch {
        // Ignore storage errors
      }
    } else {
      const updated = [...todayTemporaryTasks, newItem];
      setTodayTemporaryTasks(updated);
      try {
        localStorage.setItem(
          `atreya-dinacharya-temp-${todayKey}`,
          JSON.stringify(updated)
        );
      } catch {
        // Ignore storage errors
      }
    }

    setNewTitle("");
    setNewNote("");
  };

  const togglePermanentStatus = (
    task: ScheduleItem,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (!task.isCustom || !todayKey) return;

    if (task.isPermanent) {
      const updatedPerm = customPermanentTasks.filter((t) => t.id !== task.id);
      const updatedTemp = [
        ...todayTemporaryTasks,
        { ...task, isPermanent: false },
      ];
      setCustomPermanentTasks(updatedPerm);
      setTodayTemporaryTasks(updatedTemp);
      localStorage.setItem(
        "atreya-dinacharya-perm-tasks",
        JSON.stringify(updatedPerm)
      );
      localStorage.setItem(
        `atreya-dinacharya-temp-${todayKey}`,
        JSON.stringify(updatedTemp)
      );
    } else {
      const updatedTemp = todayTemporaryTasks.filter((t) => t.id !== task.id);
      const updatedPerm = [
        ...customPermanentTasks,
        { ...task, isPermanent: true },
      ];
      setTodayTemporaryTasks(updatedTemp);
      setCustomPermanentTasks(updatedPerm);
      localStorage.setItem(
        `atreya-dinacharya-temp-${todayKey}`,
        JSON.stringify(updatedTemp)
      );
      localStorage.setItem(
        "atreya-dinacharya-perm-tasks",
        JSON.stringify(updatedPerm)
      );
    }
  };

  const deleteCustomTask = (task: ScheduleItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!task.isCustom || !todayKey) return;

    if (task.isPermanent) {
      const updated = customPermanentTasks.filter((t) => t.id !== task.id);
      setCustomPermanentTasks(updated);
      localStorage.setItem(
        "atreya-dinacharya-perm-tasks",
        JSON.stringify(updated)
      );
    } else {
      const updated = todayTemporaryTasks.filter((t) => t.id !== task.id);
      setTodayTemporaryTasks(updated);
      localStorage.setItem(
        `atreya-dinacharya-temp-${todayKey}`,
        JSON.stringify(updated)
      );
    }
  };

  // Alignment Metrics
  const totalCount = allScheduleItems.length;
  const doneCount = allScheduleItems.filter((item) =>
    completedIds.includes(item.id)
  ).length;
  const alignmentPercent =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const morningTotal = allScheduleItems.filter(
    (t) => t.category === "dinacharya"
  ).length;
  const morningDone = allScheduleItems.filter(
    (t) => t.category === "dinacharya" && completedIds.includes(t.id)
  ).length;

  const studyTotal = allScheduleItems.filter(
    (t) => t.category === "daywork"
  ).length;
  const studyDone = allScheduleItems.filter(
    (t) => t.category === "daywork" && completedIds.includes(t.id)
  ).length;

  const nightTotal = allScheduleItems.filter(
    (t) => t.category === "ratricharya"
  ).length;
  const nightDone = allScheduleItems.filter(
    (t) => t.category === "ratricharya" && completedIds.includes(t.id)
  ).length;

  const missedTasks = allScheduleItems.filter(
    (t) =>
      nowMinutes > 0 &&
      nowMinutes > timeToMinutes(t.endTime) &&
      !completedIds.includes(t.id)
  );

  const visibleTasks = allScheduleItems.filter((item) => {
    if (showOnlyPermanent && !item.isPermanent) return false;
    if (activeFilter !== "all" && item.category !== activeFilter) return false;
    return true;
  });

  // Circular SVG Ring Math
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (alignmentPercent / 100) * circumference;

  const sliderProgressPercent = ((newDurationHrs - 0.5) / 5.5) * 100;

  return (
    <div
      className={`min-h-screen pb-24 transition-colors duration-300 ${surfaceMode}`}
    >
      {/* Scoped Obsidian-Emerald & Alabaster Soft-UI Neumorphism */}
      <style>{`
        .dark-neu {
          --neu-bg: #131916;
          --neu-text: #e8f0ec;
          --neu-sub: #8fa399;
          --neu-accent: #10b981;
          --neu-track: #223029;
          --neu-shadow-dark: #090c0b;
          --neu-shadow-light: #1d2621;
          background-color: var(--neu-bg);
          color: var(--neu-text);
        }

        .light-neu {
          --neu-bg: #e4ebe7;
          --neu-text: #16241d;
          --neu-sub: #52665c;
          --neu-accent: #059669;
          --neu-track: #c4d1ca;
          --neu-shadow-dark: #c2cac5;
          --neu-shadow-light: #ffffff;
          background-color: var(--neu-bg);
          color: var(--neu-text);
        }

        .neu-raised {
          background: var(--neu-bg);
          box-shadow:
            8px 8px 16px var(--neu-shadow-dark),
            -8px -8px 16px var(--neu-shadow-light);
          border: 1px solid rgba(255, 255, 255, 0.04);
          transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .neu-raised-sm {
          background: var(--neu-bg);
          box-shadow:
            5px 5px 10px var(--neu-shadow-dark),
            -5px -5px 10px var(--neu-shadow-light);
          border: 1px solid rgba(255, 255, 255, 0.04);
          transition: all 0.2s ease;
        }

        .neu-raised-sm:hover {
          transform: translateY(-1px);
        }

        .neu-pressed {
          background: var(--neu-bg);
          box-shadow:
            inset 6px 6px 12px var(--neu-shadow-dark),
            inset -6px -6px 12px var(--neu-shadow-light);
          border: 1px solid rgba(16, 185, 129, 0.26);
          transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .neu-well {
          background: var(--neu-bg);
          box-shadow:
            inset 6px 6px 12px var(--neu-shadow-dark),
            inset -6px -6px 12px var(--neu-shadow-light);
        }

        .neu-circle-btn {
          background: var(--neu-bg);
          box-shadow:
            4px 4px 8px var(--neu-shadow-dark),
            -4px -4px 8px var(--neu-shadow-light);
          transition: all 0.2s ease;
        }

        .neu-circle-btn-active {
          background: var(--neu-bg);
          box-shadow:
            inset 4px 4px 8px var(--neu-shadow-dark),
            inset -4px -4px 8px var(--neu-shadow-light);
          border: 1px solid rgba(16, 185, 129, 0.25);
        }

        input[type="range"].neu-slider {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          cursor: pointer;
        }

        input[type="range"].neu-slider::-webkit-slider-runnable-track {
          height: 8px;
          border-radius: 999px;
        }

        input[type="range"].neu-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 999px;
          background: var(--neu-accent);
          border: 3px solid var(--neu-bg);
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.55);
          margin-top: -6px;
        }
      `}</style>

      <div className="max-w-6xl mx-auto pt-8 px-4 sm:px-6">
        {/* 1. TOP BAR */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <Link
            href="/"
            className="neu-raised-sm inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold tracking-wide"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-500" />
            <span>Back to ATREYA Med</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {currentTimeStr && (
              <span className="neu-well px-3.5 py-2 rounded-2xl text-[11px] font-mono font-bold text-emerald-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {currentTimeStr}
              </span>
            )}

            <button
              type="button"
              onClick={toggleSurfaceMode}
              className="neu-raised-sm px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              {surfaceMode === "dark-neu" ? (
                <>
                  <Sun className="w-4 h-4 text-[#D4AF37]" />
                  <span>Alabaster Soft-UI</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-emerald-700" />
                  <span>Obsidian Soft-UI</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetToday}
              className="neu-raised-sm px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 opacity-80 hover:opacity-100 cursor-pointer"
              title="Reset Today's Checkmarks"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
              <span className="hidden sm:inline">Reset Day</span>
            </button>
          </div>
        </div>

        {/* LIVE ALERT BANNER */}
        {latestAlertBanner && (
          <div className="neu-pressed rounded-2xl p-4 mb-8 flex items-center justify-between gap-4 border-l-4 border-l-emerald-500">
            <div className="flex items-center gap-3">
              <div className="neu-circle-btn w-10 h-10 rounded-xl flex items-center justify-center text-emerald-500 shrink-0">
                <BellRing className="w-4 h-4 animate-bounce" />
              </div>
              <div>
                <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-500">
                  SCHEDULE MONITOR ALERT
                </p>
                <p className="text-xs sm:text-sm font-bold mt-0.5">
                  {latestAlertBanner}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLatestAlertBanner(null)}
              className="neu-raised-sm px-3 py-1.5 rounded-xl text-[11px] font-bold opacity-80 hover:opacity-100 cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 2. HERO HEADER & LIVE DOSHA CHRONOBIOLOGY CLOCK */}
        <div className="neu-raised rounded-3xl p-6 sm:p-8 mb-8">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="neu-pressed px-3.5 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-500 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> Swasthavritta Chronobiology &amp;
              Focus OS
            </span>
            {todayKey && (
              <span className="neu-raised-sm px-3.5 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest opacity-75">
                Date: {todayKey}
              </span>
            )}
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight mb-2">
            Dinacharya &amp; Ratricharya{" "}
            <span className="text-emerald-500">Palan</span>
          </h1>
          <p className="text-sm sm:text-base opacity-75 max-w-3xl leading-relaxed mb-6">
            Align your daily rhythm with classical{" "}
            <em>Ashtanga Hridaya</em> and <em>Charaka Samhita</em> protocols,
            lock permanent BAMS study blocks, and receive real-time
            missed-window alerts.
          </p>

          {/* Recessed Live Dosha Clock */}
          <div className="neu-well rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="neu-circle-btn w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-emerald-500">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-emerald-500">
                  LIVE BIOLOGICAL WINDOW{" "}
                  {currentTimeStr && `· ${currentTimeStr}`}
                </span>
                <h2 className="font-heading text-lg sm:text-xl font-bold mt-0.5">
                  {activeDoshaKala.dosha}{" "}
                  <span className="text-xs font-mono opacity-65 font-normal">
                    ({activeDoshaKala.window})
                  </span>
                </h2>
                <p className="text-xs opacity-75 mt-1">
                  {activeDoshaKala.advice}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. FOCUS CORE DIAL + CUSTOM ROUTINE BUILDER + DEADLINE GUARD */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 mb-10 items-stretch">
          {/* LEFT (5 COLS): SATTVA-OJAS RING DIAL + 3 TACTILE SWITCHES */}
          <div className="lg:col-span-5 neu-raised rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-65">
                DINACHARYA &amp; STUDY CORE
              </span>
              <span
                className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]"
                title="Chronobiology Monitor Active"
              />
            </div>

            {/* Circular SVG Ring */}
            <div className="my-6 flex flex-col items-center justify-center">
              <div className="neu-well w-48 h-48 rounded-full flex items-center justify-center relative p-4">
                <div className="neu-raised w-36 h-36 rounded-full flex flex-col items-center justify-center relative">
                  <svg
                    className="absolute inset-0 w-full h-full -rotate-90"
                    viewBox="0 0 140 140"
                  >
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="opacity-10"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke="#10b981"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      style={{ transition: "stroke-dashoffset 0.5s ease" }}
                    />
                  </svg>
                  <span className="font-heading text-3xl font-black text-emerald-500">
                    {alignmentPercent}%
                  </span>
                  <span className="text-[9px] font-mono uppercase tracking-widest opacity-65 mt-0.5">
                    Sattva-Ojas Score
                  </span>
                  <span className="text-[10px] font-bold mt-1">
                    {doneCount} / {totalCount} Blocks
                  </span>
                </div>
              </div>

              {/* 3 Category Progress Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-5 text-[11px] font-bold">
                <span className="neu-raised-sm px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  Morning: {morningDone}/{morningTotal}
                </span>
                <span className="neu-raised-sm px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Study: {studyDone}/{studyTotal}
                </span>
                <span className="neu-raised-sm px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                  <Moon className="w-3.5 h-3.5 text-emerald-500" />
                  Night: {nightDone}/{nightTotal}
                </span>
              </div>
            </div>

            {/* 3 Physical Tactile Control Switches */}
            <div className="pt-4 border-t border-current/10">
              <div className="flex items-center justify-center gap-5 mb-3">
                <button
                  type="button"
                  onClick={() => void handleToggleNotifications()}
                  title="Toggle Missed-Schedule Push Notifications"
                  aria-label="Toggle Push Notifications"
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer ${
                    notificationsEnabled
                      ? "neu-circle-btn-active text-emerald-500"
                      : "neu-circle-btn opacity-60"
                  }`}
                >
                  <Power className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setSoundChimeEnabled((v) => !v)}
                  title="Toggle 528Hz Alert Chime"
                  aria-label="Toggle Alert Chime"
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer ${
                    soundChimeEnabled
                      ? "neu-circle-btn-active text-emerald-500"
                      : "neu-circle-btn opacity-60"
                  }`}
                >
                  {soundChimeEnabled ? (
                    <Volume2 className="w-5 h-5" />
                  ) : (
                    <VolumeX className="w-5 h-5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowOnlyPermanent((v) => !v)}
                  title="Show Permanent Daily Routines Only"
                  aria-label="Toggle Permanent Only Filter"
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer ${
                    showOnlyPermanent
                      ? "neu-circle-btn-active text-[#D4AF37]"
                      : "neu-circle-btn opacity-60"
                  }`}
                >
                  <Bookmark
                    className={`w-5 h-5 ${
                      showOnlyPermanent ? "fill-current" : ""
                    }`}
                  />
                </button>
              </div>

              <p className="text-[11px] text-center opacity-70">
                Alerts:{" "}
                <strong className="text-emerald-500">
                  {notificationsEnabled ? "ON" : "OFF"}
                </strong>{" "}
                · Chime:{" "}
                <strong className="text-emerald-500">
                  {soundChimeEnabled ? "528Hz" : "Muted"}
                </strong>{" "}
                · View:{" "}
                <strong className="text-[#D4AF37]">
                  {showOnlyPermanent ? "Permanent Only" : "All Tasks"}
                </strong>
              </p>
            </div>
          </div>

          {/* RIGHT (7 COLS): CUSTOM BUILDER + DEADLINE GUARD */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-7">
            {/* Custom Routine & BAMS Study Block Builder */}
            <form
              onSubmit={handleAddCustomTask}
              className="neu-raised rounded-3xl p-6 sm:p-7 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-500">
                    CUSTOM SCHEDULE &amp; TO-DO BUILDER
                  </p>
                  <h2 className="font-heading text-lg font-bold mt-0.5">
                    Add Study Block or Custom Habit
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setNewIsPermanent((v) => !v)}
                  className={`px-3.5 py-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer ${
                    newIsPermanent
                      ? "neu-pressed text-emerald-500"
                      : "neu-raised-sm opacity-80"
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>
                    {newIsPermanent ? "Permanent Daily" : "Today Only"}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6 neu-well rounded-2xl px-4 py-2.5">
                  <label className="block text-[9px] font-mono font-bold uppercase tracking-wider opacity-60">
                    BLOCK / TASK TITLE
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Charaka Sutrasthana Revision"
                    className="w-full bg-transparent text-xs sm:text-sm font-bold placeholder:opacity-45 focus:outline-none mt-0.5"
                  />
                </div>

                <div className="sm:col-span-3 neu-well rounded-2xl px-3.5 py-2.5">
                  <label className="block text-[9px] font-mono font-bold uppercase tracking-wider opacity-60">
                    START TIME
                  </label>
                  <input
                    type="time"
                    value={newStartTime}
                    onChange={(e) => setNewStartTime(e.target.value)}
                    className="w-full bg-transparent text-xs sm:text-sm font-bold focus:outline-none mt-0.5"
                  />
                </div>

                <div className="sm:col-span-3 neu-well rounded-2xl px-3.5 py-2.5">
                  <label className="block text-[9px] font-mono font-bold uppercase tracking-wider opacity-60">
                    CATEGORY
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as TaskCategory)
                    }
                    className="w-full bg-transparent text-xs font-bold focus:outline-none mt-1"
                  >
                    <option value="daywork" className="text-black">
                      Study / Work
                    </option>
                    <option value="dinacharya" className="text-black">
                      Dinacharya
                    </option>
                    <option value="ratricharya" className="text-black">
                      Ratricharya
                    </option>
                  </select>
                </div>
              </div>

              <div className="neu-well rounded-2xl px-4 py-2.5">
                <label className="block text-[9px] font-mono font-bold uppercase tracking-wider opacity-60">
                  OPTIONAL NOTE / TARGET CHAPTER
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="e.g., Complete 40 Agada Tantra MCQs + viva shlokas"
                  className="w-full bg-transparent text-xs font-medium placeholder:opacity-45 focus:outline-none mt-0.5"
                />
              </div>

              {/* Recessed Duration Slider */}
              <div className="neu-well rounded-2xl px-4 py-3.5">
                <div className="flex flex-wrap justify-between gap-2 text-[10px] font-mono font-bold uppercase mb-2">
                  <span className="opacity-70">DEDICATED DURATION</span>
                  <span className="text-emerald-500">
                    {newDurationHrs} HRS ({format12Hour(newStartTime)} –{" "}
                    {format12Hour(computeEndTime(newStartTime, newDurationHrs))}
                    )
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="6"
                  step="0.5"
                  value={newDurationHrs}
                  onChange={(e) =>
                    setNewDurationHrs(parseFloat(e.target.value))
                  }
                  className="w-full neu-slider"
                  style={{
                    background: `linear-gradient(to right, #10b981 0%, #10b981 ${sliderProgressPercent}%, var(--neu-track) ${sliderProgressPercent}%, var(--neu-track) 100%)`,
                    borderRadius: "999px",
                    height: "8px",
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] font-mono opacity-70">
                  Auto-alert deadline:{" "}
                  <strong className="text-emerald-500">
                    {format12Hour(computeEndTime(newStartTime, newDurationHrs))}
                  </strong>
                </span>

                <button
                  type="submit"
                  className="neu-raised-sm px-5 py-3 rounded-2xl text-xs font-extrabold text-emerald-500 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Add to Schedule</span>
                </button>
              </div>
            </form>

            {/* Chronobiology Deadline Guard Card */}
            <div className="neu-raised rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-500 flex items-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5" /> CHRONOBIOLOGY DEADLINE
                  GUARD
                </span>
                <h3 className="font-heading text-lg font-bold">
                  {missedTasks.length === 0
                    ? "All Passed Time Windows On Track"
                    : `${missedTasks.length} Block${
                        missedTasks.length > 1 ? "s" : ""
                      } Missed Scheduled Window`}
                </h3>
                <p className="text-xs opacity-70 leading-relaxed max-w-md">
                  {missedTasks.length === 0
                    ? "Your Dinacharya and study blocks are aligned. An alert fires automatically if any time window passes unchecked."
                    : `Pending overdue: ${missedTasks
                        .map((t) => t.title)
                        .join(", ")}.`}
                </p>
              </div>

              <button
                type="button"
                onClick={triggerTestAlert}
                className="neu-raised-sm px-5 py-3 rounded-2xl text-xs font-extrabold text-emerald-500 shrink-0 cursor-pointer"
              >
                Test Alert
              </button>
            </div>
          </div>
        </div>

        {/* 4. PERIOD FILTER SWITCHER */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="neu-well p-1.5 rounded-2xl flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all" as const, label: `All Blocks (${totalCount})` },
                {
                  id: "dinacharya" as const,
                  label: `☀ Pratah Dinacharya (${morningTotal})`,
                },
                {
                  id: "daywork" as const,
                  label: `📚 Study & Work (${studyTotal})`,
                },
                {
                  id: "ratricharya" as const,
                  label: `☾ Ratricharya (${nightTotal})`,
                },
              ] as const
            ).map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "neu-raised text-emerald-500"
                      : "opacity-65 hover:opacity-100"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-mono opacity-65">
            Tap any protocol card to press &amp; record adherence
          </span>
        </div>

        {/* 5. UNIFIED TACTILE SCHEDULE CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          {visibleTasks.map((task) => {
            const isDone = completedIds.includes(task.id);
            const startMins = timeToMinutes(task.startTime);
            const endMins = timeToMinutes(task.endTime);
            const isOverdue = !isDone && nowMinutes > 0 && nowMinutes > endMins;
            const isActiveNow =
              !isDone &&
              nowMinutes > 0 &&
              nowMinutes >= startMins &&
              nowMinutes <= endMins;

            return (
              <div
                key={task.id}
                onClick={() => toggleComplete(task.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleComplete(task.id);
                  }
                }}
                className={`rounded-3xl p-6 cursor-pointer select-none flex flex-col justify-between ${
                  isDone ? "neu-pressed opacity-90" : "neu-raised hover:-translate-y-0.5"
                }`}
              >
                <div>
                  {/* Metadata Badges + Check Orb */}
                  <div className="flex items-start justify-between gap-4 mb-3.5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg neu-well text-emerald-500">
                          {task.category === "dinacharya"
                            ? "☀ DINACHARYA"
                            : task.category === "daywork"
                            ? `📚 STUDY · ${task.durationHrs}H`
                            : "☾ RATRICHARYA"}
                        </span>

                        <span className="text-[10px] font-mono opacity-75">
                          {format12Hour(task.startTime)} –{" "}
                          {format12Hour(task.endTime)}
                        </span>

                        {task.isCustom && (
                          <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-lg neu-well text-[#D4AF37]">
                            {task.isPermanent ? "Permanent" : "Today Only"}
                          </span>
                        )}

                        {isActiveNow && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-[9px] font-mono font-bold uppercase inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                            Active Now
                          </span>
                        )}

                        {isOverdue && (
                          <span className="px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-400 text-[9px] font-mono font-bold uppercase inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Missed Window
                          </span>
                        )}
                      </div>

                      {task.sanskrit && (
                        <h3 className="font-heading text-xl font-bold pt-1">
                          {task.sanskrit}
                        </h3>
                      )}

                      <p
                        className={`font-bold ${
                          task.sanskrit
                            ? "text-xs text-emerald-500"
                            : "font-heading text-lg pt-1"
                        } ${isDone ? "line-through opacity-75" : ""}`}
                      >
                        {task.title}
                      </p>
                    </div>

                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                        isDone
                          ? "neu-circle-btn-active text-emerald-500"
                          : "neu-circle-btn opacity-45"
                      }`}
                    >
                      <Check
                        className={`w-5 h-5 ${
                          isDone ? "stroke-[3]" : "stroke-[2]"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Clinical Mechanism / Task Description */}
                  <p className="text-xs sm:text-sm opacity-75 leading-relaxed mb-5">
                    {task.subtitle}
                  </p>
                </div>

                {/* Footer: Classical Sutra / Dosha Impact OR Custom Pin/Delete */}
                <div className="pt-3.5 border-t border-current/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="opacity-65">
                    {task.sutraRef ||
                      (task.isCustom ? "Custom Scholar Schedule" : "Swasthavritta")}
                  </span>

                  <div className="flex items-center gap-2">
                    {task.doshaImpact && (
                      <span className="font-bold text-emerald-500">
                        {task.doshaImpact}
                      </span>
                    )}

                    {task.isCustom && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => togglePermanentStatus(task, e)}
                          className="neu-raised-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#D4AF37] cursor-pointer"
                        >
                          {task.isPermanent ? "Make 1-Day" : "Make Permanent"}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => deleteCustomTask(task, e)}
                          aria-label={`Delete ${task.title}`}
                          className="neu-raised-sm p-1.5 rounded-lg text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 6. MODULAR SWASTHAVRITTA SUB-REPOSITORY DOCK */}
        <div className="neu-raised rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-500 font-bold mb-1">
                MODULAR SWASTHAVRITTA REPOSITORY ARCHITECTURE
              </p>
              <h2 className="font-heading text-xl sm:text-2xl font-bold">
                Dedicated Sub-Modules (Next Up)
              </h2>
            </div>
            <span className="neu-well px-3.5 py-1.5 rounded-xl text-[11px] font-mono opacity-75">
              app/dinacharya/*
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                title: "Agni & Koshtha Daily Analyzer",
                route: "/dinacharya/agni-koshtha",
                desc: "Log daily Jatharagni state (Sama, Vishama, Tikshna, Manda) and Bristol-Ayurvedic Mala Pariksha.",
                badge: "Module 02",
              },
              {
                title: "Ritucharya & Ritu-Sandhi Shield",
                route: "/dinacharya/ritucharya",
                desc: "Automatic 6-Season (Shad-Ritu) dietary & lifestyle transitions with 14-day Ritu-Sandhi alerts.",
                badge: "Module 03",
              },
              {
                title: "Adharaniya & Dharaniya Vega Log",
                route: "/dinacharya/vega-tracker",
                desc: "Track physical urges never to suppress (Charaka Sutra Ch. 7) alongside Manasika Sattva hygiene.",
                badge: "Module 04",
              },
            ].map((mod) => (
              <div
                key={mod.route}
                className="neu-well rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono mb-2">
                    <span className="text-emerald-500 font-bold uppercase">
                      {mod.badge}
                    </span>
                    <span className="opacity-55">{mod.route}</span>
                  </div>
                  <h3 className="font-heading text-base font-bold mb-1.5">
                    {mod.title}
                  </h3>
                  <p className="text-xs opacity-70 leading-relaxed mb-4">
                    {mod.desc}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-emerald-500 flex items-center gap-1">
                  Ready for Dedicated Repository{" "}
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
