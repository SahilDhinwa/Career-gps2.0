"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import Link from "next/link";

import CMSReviewQueue from "@/components/admin/CMSReviewQueue";
import { parseCMSVideo, VIDEO_PLACEMENTS, type VideoPlacement } from "@/lib/cms/video";
import CMSContentLibrary from "@/components/admin/CMSContentLibrary";
import AnalyticsMigrationPanel from "@/components/admin/AnalyticsMigrationPanel";
import { DINACHARYA_CAMPAIGN_PATH, type AyurvedaBasicsFunnel, type AyurvedaBasicsMetric } from "@/lib/analytics/ayurveda-basics";

import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Database,
  FileText,
  Film,
  Loader2,
  LockKeyhole,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Terminal,
  Upload,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { requestConfirmation } from "@/lib/ui/confirm";

type Tab = "users" | "analytics" | "cms";

type AdminUser = {
  id: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
  isPremium?: boolean;
  entitlement?: {
    status: string;
    planId: string | null;
    expiresAt: string | null;
    unlimited: boolean;
  };
};

type UsersResponse = {
  users: AdminUser[];
  nextCursor: string | null;
};

type Visitor = {
  id: string;
  name: string;
  visits: number;
  time: string | null;
};

type DailyMetric = {
  date: string;
  totalVisits: number;
  uniqueVisitors: number;
};

type AnalyticsResponse = {
  source: "aggregated" | "pending_migration";
  schemaVersion?: number;
  totalViews: number;
  uniqueVisitors: number;
  updatedAt: string | null;
  daily: DailyMetric[];
  recent: Visitor[];
  ayurvedaBasics?: AyurvedaBasicsFunnel | null;
};

const lessonMetrics: readonly [AyurvedaBasicsMetric, string][] = [
  ["starts", "Lesson starts"],
  ["completions", "Quiz completions"],
  ["signups", "Explorer signups from the lesson"],
  ["interest", "Course interest clicks"],
];

type CMSKind = "video" | "document";

type DocumentType =
  | "past_paper"
  | "notes"
  | "template";

type Notice = {
  type: "success" | "error";
  message: string;
};

const PAGE_SIZE = 50;

async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      ...(options?.body
        ? {
            "Content-Type": "application/json",
          }
        : {}),
      ...options?.headers,
    },
  });

  const result: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const message =
      result &&
      typeof result === "object" &&
      "error" in result &&
      typeof result.error === "string"
        ? result.error
        : `Request failed (${response.status}).`;

    throw new Error(message);
  }

  return result as T;
}

function formatDate(value: string | null) {
  if (!value) return "Unknown";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleString();
}

function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-emerald-900/50 bg-[#09120f]/95 p-5 shadow-[0_0_35px_rgba(16,185,129,0.04)] ${className}`}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/50 p-3 text-emerald-400">
        <Icon size={20} />
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-wide text-white">
          {title}
        </h2>

        <p className="mt-1 text-sm text-zinc-400">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex min-h-48 items-center justify-center gap-3 text-emerald-400">
      <Loader2
        className="animate-spin"
        size={22}
      />

      <span className="text-sm">
        Loading secure data...
      </span>
    </div>
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("users");

  const [authorized, setAuthorized] =
    useState(false);

  const [checking, setChecking] =
    useState(true);

  const [accessError, setAccessError] =
    useState("");

  const [notice, setNotice] =
    useState<Notice | null>(null);

  // ------------------------------------------
  // USER MANAGEMENT
  // ------------------------------------------

  const [users, setUsers] =
    useState<AdminUser[]>([]);

  const [usersLoading, setUsersLoading] =
    useState(false);

  const [usersLoaded, setUsersLoaded] =
    useState(false);

  const [usersError, setUsersError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [cursor, setCursor] =
    useState<string | null>(null);

  const [nextCursor, setNextCursor] =
    useState<string | null>(null);

  const [cursorHistory, setCursorHistory] =
    useState<Array<string | null>>([]);

  const [page, setPage] =
    useState(1);

  const [updatingUser, setUpdatingUser] =
    useState<string | null>(null);

  // ------------------------------------------
  // ANALYTICS
  // ------------------------------------------

  const [analytics, setAnalytics] =
    useState<AnalyticsResponse | null>(null);

  const [analyticsLoading, setAnalyticsLoading] =
    useState(false);

  const [analyticsLoaded, setAnalyticsLoaded] =
    useState(false);

  const [analyticsError, setAnalyticsError] =
    useState("");

  // ------------------------------------------
  // CMS SUBMISSIONS
  // ------------------------------------------

  const [cmsKind, setCmsKind] =
    useState<CMSKind>("video");

  const [cmsProf, setCmsProf] =
    useState<VideoPlacement>("prof-2");

  const [cmsTitle, setCmsTitle] =
    useState("");

  const [cmsUrl, setCmsUrl] =
    useState("");
  const videoPlatform = parseCMSVideo(cmsUrl.trim())?.platform;

  const [cmsDocType, setCmsDocType] =
    useState<DocumentType>("notes");

  const [publishing, setPublishing] =
    useState(false);

  const [cmsRefreshKey, setCmsRefreshKey] =
    useState(0);

  // ------------------------------------------
  // ADMINISTRATOR VERIFICATION
  // ------------------------------------------

  const verifyAccess = useCallback(async () => {
    setChecking(true);
    setAccessError("");

    try {
      const result = await apiRequest<{
        authenticated: boolean;
        admin: boolean;
      }>("/api/admin/session");

      if (
        !result.authenticated ||
        !result.admin
      ) {
        throw new Error(
          "Administrator authorization required."
        );
      }

      setAuthorized(true);
    } catch (error) {
      setAuthorized(false);

      setAccessError(
        error instanceof Error
          ? error.message
          : "Access denied."
      );
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void verifyAccess();
  }, [verifyAccess]);

  // ------------------------------------------
  // LOAD USERS
  // ------------------------------------------

  const loadUsers = useCallback(
    async (
      selectedCursor: string | null
    ) => {
      setUsersLoading(true);
      setUsersError("");

      try {
        const params =
          new URLSearchParams();

        if (selectedCursor) {
          params.set(
            "cursor",
            selectedCursor
          );
        }

        const url = params.size
          ? `/api/admin/users?${params.toString()}`
          : "/api/admin/users";

        const result =
          await apiRequest<UsersResponse>(
            url
          );

        setUsers(
          Array.isArray(result.users)
            ? result.users
            : []
        );

        setNextCursor(
          result.nextCursor ?? null
        );

        setUsersLoaded(true);
      } catch (error) {
        setUsersError(
          error instanceof Error
            ? error.message
            : "Unable to load users."
        );
      } finally {
        setUsersLoading(false);
      }
    },
    []
  );

  // ------------------------------------------
  // LOAD ANALYTICS
  // ------------------------------------------

  const loadAnalytics = useCallback(
    async () => {
      setAnalyticsLoading(true);
      setAnalyticsError("");

      try {
        const result =
          await apiRequest<AnalyticsResponse>(
            "/api/admin/analytics"
          );

        setAnalytics(result);
        setAnalyticsLoaded(true);
      } catch (error) {
        setAnalyticsError(
          error instanceof Error
            ? error.message
            : "Unable to load analytics."
        );
      } finally {
        setAnalyticsLoading(false);
      }
    },
    []
  );

  // ------------------------------------------
  // LAZY DATA LOADING
  // ------------------------------------------

  useEffect(() => {
    if (!authorized) return;

    if (
      tab === "users" &&
      !usersLoaded
    ) {
      void loadUsers(cursor);
    }

    if (
      tab === "analytics" &&
      !analyticsLoaded
    ) {
      void loadAnalytics();
    }
  }, [
    authorized,
    tab,
    usersLoaded,
    analyticsLoaded,
    cursor,
    loadUsers,
    loadAnalytics,
  ]);

  // ------------------------------------------
  // UPDATE PREMIUM
  // ------------------------------------------

  async function changePremium(
    user: AdminUser
  ) {
    if (updatingUser) return;

    const newValue =
      !Boolean(user.isPremium);

    const decision = await requestConfirmation({
      title: newValue ? "Grant Pro access" : "Revoke Pro access",
      message: `${newValue ? "Activate" : "Deactivate"} premium access for ${user.email || user.displayName || user.id}?`,
      confirmLabel: newValue ? "Grant 30 days" : "Revoke access",
    });
    if (!decision.confirmed) return;

    setUpdatingUser(user.id);
    setNotice(null);

    try {
      await apiRequest(
        "/api/admin/users",
        {
          method: "PATCH",
          body: JSON.stringify({
            userId: user.id,
            operation: newValue
              ? "grant_until"
              : "revoke",
            days: newValue ? 30 : undefined,
            reason: newValue
              ? "30-day grant from the admin console"
              : "Revoked from the admin console",
          }),
        }
      );

      setUsers((current) =>
        current.map((entry) =>
          entry.id === user.id
            ? {
                ...entry,
                isPremium: newValue,
              }
            : entry
        )
      );

      setNotice({
        type: "success",
        message:
          "Premium access updated successfully.",
      });
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Premium update failed.",
      });
    } finally {
      setUpdatingUser(null);
    }
  }

  // ------------------------------------------
  // SUBMIT CMS CONTENT FOR REVIEW
  // ------------------------------------------

  async function publishContent(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (publishing) return;

    setPublishing(true);
    setNotice(null);

    try {
      const payload =
        cmsKind === "video"
          ? {
              kind: "video",
              title:
                cmsTitle.trim(),
              url:
                cmsUrl.trim(),
              prof:
                cmsProf,
              operation:
                "create",
              status:
                "review",
            }
          : {
              kind: "document",
              title:
                cmsTitle.trim(),
              url:
                cmsUrl.trim(),
              type:
                cmsDocType,
              operation:
                "create",
              status:
                "review",
            };

      await apiRequest(
        "/api/admin/cms/submissions",
        {
          method: "POST",
          body:
            JSON.stringify(payload),
        }
      );

      setCmsRefreshKey(
        (previous) => previous + 1
      );

      setCmsTitle("");
      setCmsUrl("");

      setNotice({
        type: "success",
        message:
          "Content submitted for review. It will become public only after approval.",
      });
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Submission failed.",
      });
    } finally {
      setPublishing(false);
    }
  }

  // ------------------------------------------
  // USER PAGINATION
  // ------------------------------------------

  function goNext() {
    if (
      !nextCursor ||
      usersLoading
    ) {
      return;
    }

    setCursorHistory(
      (history) => [
        ...history,
        cursor,
      ]
    );

    setCursor(nextCursor);

    setPage(
      (value) => value + 1
    );

    void loadUsers(nextCursor);
  }

  function goPrevious() {
    if (
      !cursorHistory.length ||
      usersLoading
    ) {
      return;
    }

    const previous =
      cursorHistory[
        cursorHistory.length - 1
      ];

    setCursorHistory(
      (history) =>
        history.slice(0, -1)
    );

    setCursor(previous);

    setPage(
      (value) =>
        Math.max(1, value - 1)
    );

    void loadUsers(previous);
  }

  // ------------------------------------------
  // DERIVED USER & ANALYTICS DATA
  // ------------------------------------------

  const filteredUsers =
    users.filter((user) => {
      const query =
        search.trim().toLowerCase();

      if (!query) return true;

      return [
        user.displayName,
        user.email,
        user.id,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value)
            .toLowerCase()
            .includes(query)
        );
    });

  const premiumCount =
    users.filter(
      (user) => user.isPremium
    ).length;

  const aggregatesReady = analytics?.source === "aggregated";
  const dailyList = aggregatesReady && Array.isArray(analytics?.daily)
    ? analytics.daily
    : [];

  const maxDailyVisits = Math.max(
    1,
    ...dailyList.map((day) => day.totalVisits)
  );

  const inputClass =
    "w-full rounded-xl border border-emerald-900/60 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-500";

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-700/60 bg-emerald-950/60 px-4 py-2.5 text-sm font-medium text-emerald-300 transition hover:bg-emerald-900/60 disabled:cursor-not-allowed disabled:opacity-40";

  // ------------------------------------------
  // VERIFYING SCREEN
  // ------------------------------------------

  if (checking) {
    return (
      <div data-page-main="" className="flex min-h-screen items-center justify-center bg-[#030807] text-emerald-400">
        <div className="text-center">
          <Shield
            className="mx-auto mb-5 h-12 w-12 animate-pulse"
          />

          <p className="font-mono text-sm tracking-[0.2em]">
            VERIFYING ADMIN CLEARANCE
          </p>
        </div>
      </div>
    );
  }

  // ------------------------------------------
  // ACCESS DENIED SCREEN
  // ------------------------------------------

  if (!authorized) {
    return (
      <div data-page-main="" className="flex min-h-screen items-center justify-center bg-[#030807] px-4 text-white">
        <div className="w-full max-w-md rounded-2xl border border-red-900/50 bg-[#110909] p-8 text-center">
          <LockKeyhole
            className="mx-auto mb-5 h-12 w-12 text-red-400"
          />

          <h1 className="text-2xl font-bold">
            ACCESS RESTRICTED
          </h1>

          <p className="mt-3 text-sm text-zinc-400">
            {accessError ||
              "Administrator clearance required."}
          </p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                void verifyAccess()
              }
              className={buttonClass}
            >
              <RefreshCw size={16} />
              Retry
            </button>

            <Link
              href="/profile"
              className={buttonClass}
            >
              Return
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------
  // BATCOMPUTER MAIN INTERFACE
  // ------------------------------------------

  return (
    <div data-page-main="" className="min-h-screen bg-[#030807] text-zinc-200">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.09),transparent_55%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* HEADER */}

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-emerald-900/40 pb-6">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-emerald-700/50 bg-emerald-950/50 p-4">
              <Terminal
                size={28}
                className="text-emerald-400"
              />
            </div>

            <div>
              <p className="font-mono text-[10px] tracking-[0.3em] text-emerald-500">
                ATREYA MED / COMMAND CENTER
              </p>

              <h1 className="mt-1 text-2xl font-black tracking-wider text-white sm:text-3xl">
                BATCOMPUTER
              </h1>

              <p className="mt-1 flex items-center gap-2 text-xs text-emerald-400">
                <ShieldCheck size={14} />
                ADMINISTRATOR AUTHORIZED
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/admin/explore" className={buttonClass}>
              <Compass size={16} aria-hidden="true" />
              Site explorer
            </Link>
            <Link href="/admin/clinical-research" className={buttonClass}>
              <ShieldCheck size={16} />
              Clinical research
            </Link>
            <Link href="/profile" className={buttonClass}>
              <ArrowLeft size={16} />
              Back to Profile
            </Link>
          </div>
        </header>

        {/* MAIN NAVIGATION */}

        <nav
          aria-label="Admin sections"
          className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {(
            [
              {
                id: "users",
                label: "USER PROTOCOLS",
                icon: Users,
              },
              {
                id: "analytics",
                label: "ANALYTICS NODE",
                icon: Activity,
              },
              {
                id: "cms",
                label: "MAINFRAME CMS",
                icon: Database,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active =
              tab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setNotice(null);
                }}
                aria-pressed={active}
                className={`flex items-center justify-center gap-3 rounded-xl border px-4 py-4 font-mono text-xs font-bold tracking-wider transition ${
                  active
                    ? "border-emerald-500 bg-emerald-950/70 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                    : "border-zinc-800 bg-[#0b100e] text-zinc-500 hover:border-emerald-800 hover:text-zinc-200"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* GLOBAL NOTIFICATION */}

        {notice && (
          <div
            role="status"
            className={`mb-6 flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${
              notice.type === "success"
                ? "border-emerald-800 bg-emerald-950/40 text-emerald-300"
                : "border-red-900 bg-red-950/40 text-red-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {notice.type === "success" ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertTriangle size={18} />
              )}

              {notice.message}
            </div>

            <button
              type="button"
              onClick={() =>
                setNotice(null)
              }
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* USER PROTOCOLS */}

        {tab === "users" && (
          <Panel>
            <SectionHeading
              icon={Users}
              title="User Protocols"
              subtitle="Manage scholar accounts and premium access through protected server APIs."
            />

            <div className="mb-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-zinc-800 bg-black/30 p-4">
                <p className="text-xs text-zinc-500">
                  Accounts on current page
                </p>

                <p className="mt-2 text-2xl font-bold text-white">
                  {users.length}
                </p>
              </div>

              <div className="rounded-xl border border-amber-900/40 bg-black/30 p-4">
                <p className="text-xs text-zinc-500">
                  Premium on current page
                </p>

                <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-amber-400">
                  <Crown size={20} />
                  {premiumCount}
                </p>
              </div>
            </div>

            <div className="mb-5 flex flex-wrap items-center gap-3">
              <div className="relative min-w-56 flex-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  placeholder="Search current page..."
                  className={`${inputClass} pl-10`}
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  void loadUsers(cursor)
                }
                disabled={usersLoading}
                className={buttonClass}
              >
                <RefreshCw
                  size={16}
                  className={
                    usersLoading
                      ? "animate-spin"
                      : ""
                  }
                />
                Refresh
              </button>
            </div>

            {usersError && (
              <p className="mb-4 rounded-xl border border-red-900/50 p-4 text-sm text-red-400">
                {usersError}
              </p>
            )}

            {usersLoading &&
            !usersLoaded ? (
              <Spinner />
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-zinc-800">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-emerald-950/30 text-xs uppercase tracking-wider text-emerald-400">
                      <tr>
                        <th className="px-4 py-4">
                          Scholar
                        </th>
                        <th className="px-4 py-4">
                          Role
                        </th>
                        <th className="px-4 py-4">
                          Access
                        </th>
                        <th className="px-4 py-4 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.map(
                        (user) => (
                          <tr
                            key={user.id}
                            className="border-t border-zinc-800/80"
                          >
                            <td className="px-4 py-4">
                              <p className="font-medium text-white">
                                {user.displayName ||
                                  "ATREYA Scholar"}
                              </p>

                              <p className="mt-1 text-xs text-zinc-500">
                                {user.email ||
                                  "No email"}
                              </p>

                              <p className="mt-1 font-mono text-[10px] text-zinc-600">
                                {user.id}
                              </p>
                            </td>

                            <td className="px-4 py-4">
                              <span className="rounded-md border border-zinc-700 px-2 py-1 text-xs text-zinc-300">
                                Scholar
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              {user.isPremium ? (
                                <span className="inline-flex items-center gap-1 text-amber-400">
                                  <Crown size={15} />
                                  Premium
                                </span>
                              ) : (
                                <span className="text-zinc-500">
                                  Standard
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-4 text-right">
                              <button
                                type="button"
                                disabled={
                                  updatingUser !==
                                    null
                                }
                                onClick={() =>
                                  void changePremium(
                                    user
                                  )
                                }
                                className={`${buttonClass} whitespace-nowrap`}
                              >
                                {updatingUser ===
                                user.id ? (
                                  <Loader2
                                    size={15}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Crown
                                    size={15}
                                  />
                                )}

                                {user.isPremium
                                  ? "Revoke Premium"
                                  : "Grant Premium"}
                              </button>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>

                  {filteredUsers.length ===
                    0 && (
                    <p className="p-8 text-center text-sm text-zinc-500">
                      No matching accounts on this page.
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-zinc-500">
                    Page {page} · Up to{" "}
                    {PAGE_SIZE} accounts
                    per page
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={goPrevious}
                      disabled={
                        !cursorHistory.length ||
                        usersLoading
                      }
                      className={buttonClass}
                    >
                      <ChevronLeft
                        size={16}
                      />
                      Previous
                    </button>

                    <button
                      type="button"
                      onClick={goNext}
                      disabled={
                        !nextCursor ||
                        usersLoading
                      }
                      className={buttonClass}
                    >
                      Next
                      <ChevronRight
                        size={16}
                      />
                    </button>
                  </div>
                </div>
              </>
            )}
          </Panel>
        )}

        {/* ANALYTICS NODE */}

        {tab === "analytics" && (
          <div className="space-y-6">
            <Panel>
              <SectionHeading
                icon={Activity}
                title="Analytics Node 2.0"
                subtitle="Visitor totals, UTC daily activity, and the recent visitor feed."
              />

              {analytics && (
                <section aria-labelledby="ayurveda-basics-analytics" className="mb-5 rounded-xl border border-zinc-800 p-4">
                  <h3 id="ayurveda-basics-analytics" className="font-semibold text-zinc-100">Ayurveda Basics</h3>
                  {analytics.ayurvedaBasics ? (
                    <>
                      <p className="mt-1 text-sm text-zinc-400">Event counts over the last {analytics.ayurvedaBasics.days} UTC days</p>
                      <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {lessonMetrics.map(([key, label]) => (
                          <div key={key}><dt className="text-sm text-zinc-400">{label}</dt><dd className="font-mono text-xl text-zinc-100">{analytics.ayurvedaBasics?.[key]}</dd></div>
                        ))}
                      </dl>
                      {analytics.ayurvedaBasics.campaign && (
                        <section aria-labelledby="dinacharya-campaign-heading" className="mt-5 border-t border-zinc-800 pt-4">
                          <h4 id="dinacharya-campaign-heading" className="font-semibold text-zinc-100">Dinacharya outreach</h4>
                          <p className="mt-1 text-sm text-zinc-400">These events came through the tagged link and are also included in the totals above.</p>
                          <Link href={DINACHARYA_CAMPAIGN_PATH} prefetch={false} className="mt-2 inline-flex min-h-11 items-center text-sm text-emerald-300 underline underline-offset-4">Tagged lesson link</Link>
                          <dl className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-4">
                            {lessonMetrics.map(([key, label]) => (
                              <div key={key}><dt className="text-sm text-zinc-400">{key === "starts" ? "Tagged-link visits" : label}</dt><dd className="font-mono text-xl text-zinc-100">{analytics.ayurvedaBasics?.campaign[key]}</dd></div>
                            ))}
                          </dl>
                        </section>
                      )}
                    </>
                  ) : <p className="mt-1 text-sm text-zinc-400">Lesson metrics are temporarily unavailable.</p>}
                </section>
              )}

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                {analytics ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        aggregatesReady
                          ? "border-emerald-700/70 bg-emerald-950/60 text-emerald-300"
                          : "border-amber-700/70 bg-amber-950/60 text-amber-300"
                      }`}
                    >
                      {aggregatesReady ? (
                        <>
                          <CheckCircle2 size={12} />
                          Aggregated Counters Active
                        </>
                      ) : (
                        <>
                          <AlertTriangle size={12} />
                          Migration Pending
                        </>
                      )}
                    </span>

                    {analytics.updatedAt && (
                      <span className="font-mono text-[10px] text-zinc-500">
                        Updated {formatDate(analytics.updatedAt)}
                      </span>
                    )}
                  </div>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={() =>
                    void loadAnalytics()
                  }
                  disabled={analyticsLoading}
                  className={buttonClass}
                >
                  <RefreshCw
                    size={16}
                    className={
                      analyticsLoading
                        ? "animate-spin"
                        : ""
                    }
                  />
                  Refresh Analytics
                </button>
              </div>

              {analyticsError && (
                <p className="mb-4 rounded-xl border border-red-900/50 p-4 text-sm text-red-400">
                  {analyticsError}
                </p>
              )}

              {analyticsLoading &&
              !analytics ? (
                <Spinner />
              ) : analytics ? (
                <>
                  <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-emerald-900/50 bg-black/30 p-5">
                      <p className="text-xs text-zinc-500">
                        Total Visits
                      </p>

                      <p className="mt-3 text-2xl font-bold text-emerald-400">
                        {aggregatesReady ? analytics.totalViews.toLocaleString() : "Pending"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-900/50 bg-black/30 p-5">
                      <p className="text-xs text-zinc-500">
                        Unique Visitors
                      </p>

                      <p className="mt-3 text-2xl font-bold text-white">
                        {aggregatesReady ? analytics.uniqueVisitors.toLocaleString() : "Pending"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-900/50 bg-black/30 p-5">
                      <p className="text-xs text-zinc-500">
                        Recent Visitor Records
                      </p>

                      <p className="mt-3 text-2xl font-bold text-white">
                        {analytics.recent.length}
                      </p>
                    </div>
                  </div>

                  {/* 14-DAY UTC ROLLUP BREAKDOWN */}

                  {dailyList.length > 0 && (
                    <div className="mb-6 rounded-xl border border-zinc-800 bg-black/30 p-4">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-400">
                          <Calendar size={14} />
                          Daily Activity (Latest 14 Recorded Dates · UTC)
                        </p>
                        <span className="font-mono text-[10px] text-zinc-500">
                          analytics_daily
                        </span>
                      </div>

                      <div className="space-y-2">
                        {dailyList.map((day) => {
                          const barWidth = Math.max(
                            4,
                            Math.round(
                              (day.totalVisits / maxDailyVisits) * 100
                            )
                          );

                          return (
                            <div
                              key={day.date}
                              className="grid grid-cols-[90px_1fr_auto] items-center gap-3 font-mono text-xs"
                            >
                              <span className="text-zinc-400">
                                {day.date}
                              </span>

                              <div className="h-2 overflow-hidden rounded-full bg-zinc-900">
                                <div
                                  className="h-full rounded-full bg-emerald-500/80"
                                  style={{ width: `${barWidth}%` }}
                                />
                              </div>

                              <span className="text-right text-[11px] text-zinc-300">
                                <strong className="text-emerald-300">
                                  {day.totalVisits}
                                </strong>{" "}
                                visits · {day.uniqueVisitors} unique
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* BOUNDED RECENT VISITORS TABLE */}

                  <div className="overflow-x-auto rounded-xl border border-zinc-800">
                    <table className="w-full min-w-[400px] text-left text-sm">
                      <thead className="bg-emerald-950/30 text-xs uppercase text-emerald-400">
                        <tr>
                          <th className="px-4 py-4">
                            Visitor
                          </th>
                          <th className="px-4 py-4">
                            Visits
                          </th>
                          <th className="px-4 py-4">
                            Last Recorded
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {analytics.recent.map(
                          (visitor) => (
                            <tr
                              key={visitor.id}
                              className="border-t border-zinc-800/80"
                            >
                              <td className="px-4 py-4 text-white">
                                {visitor.name}
                              </td>


                              <td className="px-4 py-4">
                                {visitor.visits}
                              </td>

                              <td className="px-4 py-4 text-xs text-zinc-400">
                                {formatDate(
                                  visitor.time
                                )}
                              </td>
                            </tr>
                          )
                        )}
                        {analytics.recent.length === 0 && (
                          <tr>
                            <td colSpan={3} className="p-8 text-center text-zinc-500">
                              No visitor records available.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-4 text-xs text-zinc-500">
                    {aggregatesReady
                      ? "Totals use aggregated counters. The feed shows up to 100 recent visitor records."
                      : "Totals and daily activity will be available after historical migration. The recent visitor feed is available now."}
                  </p>
                </>
              ) : null}
            </Panel>

            {/* ANALYTICS NODE 2.0 — HISTORICAL DATA MIGRATION CONTROLS */}
            <AnalyticsMigrationPanel onMigrationComplete={loadAnalytics} />
          </div>
        )}

        {/* MAINFRAME CMS */}

        {tab === "cms" && (
          <Panel>
            <SectionHeading
              icon={Database}
              title="Mainframe CMS"
              subtitle="Submit educational videos and study resources for independent review before publication."
            />

            <div className="mb-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setCmsKind("video")
                }
                aria-pressed={
                  cmsKind === "video"
                }
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm transition ${
                  cmsKind === "video"
                    ? "border-emerald-500 bg-emerald-950/50 text-emerald-300"
                    : "border-zinc-800 text-zinc-500"
                }`}
              >
                <Film size={18} />
                Video Reel
              </button>

              <button
                type="button"
                onClick={() =>
                  setCmsKind("document")
                }
                aria-pressed={
                  cmsKind === "document"
                }
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm transition ${
                  cmsKind === "document"
                    ? "border-emerald-500 bg-emerald-950/50 text-emerald-300"
                    : "border-zinc-800 text-zinc-500"
                }`}
              >
                <FileText size={18} />
                Study Asset
              </button>
            </div>

            <form
              onSubmit={(event) =>
                void publishContent(event)
              }
              className="mx-auto max-w-2xl space-y-5"
            >
              {cmsKind === "video" && (
                <div>
                  <label
                    htmlFor="cms-prof"
                    className="mb-2 block text-sm text-zinc-300"
                  >
                    Where the video will appear
                  </label>

                  <select
                    id="cms-prof"
                    required
                    value={cmsProf}
                    onChange={(event) =>
                      setCmsProf(
                        event.target.value as VideoPlacement
                      )
                    }
                    className={inputClass}
                  >
                    {Object.entries(VIDEO_PLACEMENTS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>

                  <p className="mt-2 text-xs text-zinc-500">
                    An independent reviewer checks the video before it appears on the selected page.
                  </p>
                </div>
              )}

              <div>
                <label
                  htmlFor="cms-title"
                  className="mb-2 block text-sm text-zinc-300"
                >
                  Content Title
                </label>

                <input
                  id="cms-title"
                  required
                  minLength={3}
                  maxLength={160}
                  value={cmsTitle}
                  onChange={(event) =>
                    setCmsTitle(
                      event.target.value
                    )
                  }
                  placeholder={
                    cmsKind === "video"
                      ? "Enter video title"
                      : "Enter study resource title"
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="cms-url"
                  className="mb-2 block text-sm text-zinc-300"
                >
                  {cmsKind === "video"
                    ? "YouTube or Instagram URL"
                    : "Document URL"}
                </label>

                <input
                  id="cms-url"
                  type="url"
                  required
                  maxLength={2048}
                  value={cmsUrl}
                  onChange={(event) =>
                    setCmsUrl(
                      event.target.value
                    )
                  }
                  placeholder={
                    cmsKind === "video"
                      ? "https://www.instagram.com/reel/…"
                      : "https://..."
                  }
                  className={inputClass}
                  aria-describedby={cmsKind === "video" ? "cms-video-help" : undefined}
                />
                {cmsKind === "video" && (
                  <p id="cms-video-help" className="mt-2 text-xs text-zinc-400">
                    Paste a public Instagram Reel, YouTube Short, or YouTube video link with embedding enabled.
                    {videoPlatform && ` Detected ${videoPlatform}.`}
                  </p>
                )}
              </div>

              {cmsKind === "document" && (
                <div>
                  <label
                    htmlFor="cms-type"
                    className="mb-2 block text-sm text-zinc-300"
                  >
                    Resource Category
                  </label>

                  <select
                    id="cms-type"
                    value={cmsDocType}
                    onChange={(event) =>
                      setCmsDocType(
                        event.target.value as DocumentType
                      )
                    }
                    className={inputClass}
                  >
                    <option value="notes">
                      Study Notes
                    </option>

                    <option value="past_paper">
                      Past Paper
                    </option>

                    <option value="template">
                      Template
                    </option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={publishing}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500 bg-emerald-700/30 px-5 py-4 font-bold text-emerald-200 transition hover:bg-emerald-700/50 disabled:opacity-50"
              >
                {publishing ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Upload size={18} />
                )}

                {publishing
                  ? "SUBMITTING..."
                  : cmsKind === "video"
                    ? "SUBMIT REEL FOR REVIEW"
                    : "SUBMIT STUDY ASSET FOR REVIEW"}
              </button>
            </form>

            {/* PUBLISHED CONTENT LIBRARY */}

            <CMSContentLibrary
              refreshKey={cmsRefreshKey}
              onReviewRequested={() =>
                setCmsRefreshKey(
                  (previous) => previous + 1
                )
              }
            />

            {/* PRIVATE CMS REVIEW QUEUE */}

            <CMSReviewQueue
              refreshKey={cmsRefreshKey}
              onPublished={() =>
                setCmsRefreshKey(
                  (previous) => previous + 1
                )
              }
            />

            {/* CMS SECURITY INFORMATION */}

            <div className="mt-8 rounded-xl border border-emerald-900/40 bg-black/30 p-4">
              <div className="flex items-center gap-2 text-sm text-emerald-400">
                <ShieldCheck size={17} />
                CMS Review Workflow
              </div>

              <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                New content is stored privately
                in cms_submissions. Approved
                videos are published to
                bams_reels, and approved
                study assets are published
                to bams_assets.
              </p>

              <p className="mt-3 text-xs leading-relaxed text-emerald-400/80">
                Publishing, editing, and
                deleting content require
                independent reviewer approval.
                Authors cannot approve or
                reject their own submissions.
                Content changes are recorded
                in the administrator audit log.
              </p>
            </div>
          </Panel>
        )}

        {/* FOOTER */}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-900/30 pt-5 font-mono text-[10px] tracking-wider text-zinc-600">
          <span>
            ATREYA MED · SECURE ADMIN MAINFRAME
          </span>

          <span className="flex items-center gap-2 text-emerald-700">
            <ShieldCheck size={13} />
            SERVER-VERIFIED ACCESS
          </span>
        </footer>
      </div>
    </div>
  );
}
