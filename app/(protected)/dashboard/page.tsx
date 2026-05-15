"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LoadingPulse, PageHeader, StatusBadge } from "@/components/ui";

type DashboardData = {
  stats: {
    total: number;
    todo: number;
    inProgress: number;
    done: number;
    overdue: number;
  };
  myTasks: Array<{
    id: string;
    title: string;
    status: string;
    dueDate: string | null;
    project: { id: string; name: string };
  }>;
  overdueTasks: Array<{
    id: string;
    title: string;
    status: string;
    dueDate: string | null;
    project: { id: string; name: string };
  }>;
  recentProjects: Array<{ id: string; name: string }>;
};

type FilterKey = "all" | "TODO" | "IN_PROGRESS" | "DONE" | "overdue" | "my";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE"] as const;

function useCountUp(target: number, duration = 600) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (target === 0) {
      setN(0);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return n;
}

function StatCard({
  label,
  value,
  emoji,
  glow,
  active,
  onClick,
}: {
  label: string;
  value: number;
  emoji: string;
  glow: string;
  active: boolean;
  onClick: () => void;
}) {
  const display = useCountUp(value);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`glass w-full text-left transition-all duration-300 bg-gradient-to-br ${glow} to-transparent p-5 ${
        active
          ? "scale-[1.03] border-fuchsia-400/60 ring-2 ring-fuchsia-400/40 shadow-lg shadow-fuchsia-500/20"
          : "glass-hover border-white/10 hover:scale-[1.02]"
      }`}
    >
      <p className="text-2xl">{emoji}</p>
      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-4xl font-black text-white tabular-nums">{display}</p>
    </button>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setData(d);
      setLastSync(new Date());
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(true);
    const id = setInterval(() => load(true), 30000);
    return () => clearInterval(id);
  }, [load]);

  async function updateStatus(taskId: string, status: string) {
    setUpdatingId(taskId);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      await load(true);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Update failed");
    } finally {
      setUpdatingId(null);
    }
  }

  if (error && !data) return <p className="text-red-400">💀 {error}</p>;
  if (!data) return <LoadingPulse text="fetching your stats..." />;

  const completion =
    data.stats.total > 0 ? Math.round((data.stats.done / data.stats.total) * 100) : 0;

  const allTasks = [
    ...data.myTasks.map((t) => ({ ...t, kind: "my" as const })),
    ...data.overdueTasks
      .filter((o) => !data.myTasks.some((m) => m.id === o.id))
      .map((t) => ({ ...t, kind: "overdue" as const })),
  ];

  const filteredTasks =
    filter === "all"
      ? allTasks
      : filter === "my"
        ? data.myTasks.map((t) => ({ ...t, kind: "my" as const }))
        : filter === "overdue"
          ? data.overdueTasks.map((t) => ({ ...t, kind: "overdue" as const }))
          : allTasks.filter((t) => t.status === filter);

  const cards: { key: FilterKey; label: string; value: number; emoji: string; glow: string }[] =
    [
      { key: "all", label: "all tasks", value: data.stats.total, emoji: "📦", glow: "from-violet-500/20" },
      { key: "TODO", label: "to-do", value: data.stats.todo, emoji: "📋", glow: "from-zinc-500/20" },
      {
        key: "IN_PROGRESS",
        label: "cooking",
        value: data.stats.inProgress,
        emoji: "⚡",
        glow: "from-amber-500/20",
      },
      { key: "DONE", label: "done (W)", value: data.stats.done, emoji: "✅", glow: "from-emerald-500/20" },
      { key: "overdue", label: "late af", value: data.stats.overdue, emoji: "🔥", glow: "from-red-500/20" },
    ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="your vibe check"
        subtitle="tap stats to filter · update tasks live"
        action={
          <button
            type="button"
            onClick={() => load()}
            disabled={refreshing}
            className="btn-ghost flex items-center gap-2 disabled:opacity-50"
          >
            <span className={refreshing ? "inline-block animate-spin" : ""}>↻</span>
            {refreshing ? "syncing..." : "refresh"}
          </button>
        }
      />

      {lastSync && (
        <p className="-mt-4 text-xs text-zinc-500">
          last synced {lastSync.toLocaleTimeString()} · auto-refresh every 30s
        </p>
      )}

      {/* Progress ring + bars */}
      <div className="glass grid gap-6 p-6 lg:grid-cols-[auto_1fr] lg:items-center">
        <div className="relative mx-auto h-32 w-32">
          <div
            className="absolute inset-0 rounded-full transition-all duration-700"
            style={{
              background: `conic-gradient(from 0deg, #a855f7 0%, #22d3ee ${completion}%, rgba(255,255,255,0.08) ${completion}%)`,
            }}
          />
          <div className="absolute inset-2 flex flex-col items-center justify-center rounded-full bg-[#07070d]">
            <span className="text-3xl font-black text-white">{completion}%</span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">done</span>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold text-zinc-300">squad progress</p>
          {[
            { label: "to-do", n: data.stats.todo, color: "bg-zinc-400", pct: data.stats.total },
            {
              label: "in progress",
              n: data.stats.inProgress,
              color: "bg-amber-400",
              pct: data.stats.total,
            },
            { label: "done", n: data.stats.done, color: "bg-emerald-400", pct: data.stats.total },
            { label: "overdue", n: data.stats.overdue, color: "bg-red-400", pct: data.stats.total },
          ].map((bar) => (
            <div key={bar.label}>
              <div className="mb-1 flex justify-between text-xs text-zinc-500">
                <span>{bar.label}</span>
                <span>{bar.n}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${bar.color} transition-all duration-700 ease-out`}
                  style={{
                    width: bar.pct ? `${Math.max((bar.n / bar.pct) * 100, bar.n > 0 ? 4 : 0)}%` : "0%",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clickable stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <StatCard
            key={c.key}
            label={c.label}
            value={c.value}
            emoji={c.emoji}
            glow={c.glow}
            active={filter === c.key}
            onClick={() => setFilter((f) => (f === c.key ? "all" : c.key))}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => setFilter("my")}
        className={`text-sm font-medium transition ${
          filter === "my" ? "text-fuchsia-400" : "text-zinc-500 hover:text-white"
        }`}
      >
        🎯 or filter: my queue only
      </button>

      {/* Interactive task feed */}
      <section className="glass p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">
              {filter === "all"
                ? "📋 all tasks"
                : filter === "my"
                  ? "🎯 your queue"
                  : filter === "overdue"
                    ? "⏰ overdue"
                    : `filtered: ${filter.replace("_", " ")}`}
            </h2>
            <p className="text-xs text-zinc-500">
              {filteredTasks.length} showing · click row to expand · change status inline
            </p>
          </div>
          {filter !== "all" && (
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="text-xs text-fuchsia-400 hover:underline"
            >
              clear filter ✕
            </button>
          )}
        </div>

        {filteredTasks.length === 0 ? (
          <div className="mt-8 text-center">
            <p className="text-4xl">🌴</p>
            <p className="mt-2 text-zinc-500">nothing here for this filter — you&apos;re good</p>
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
            {filteredTasks.map((t) => {
              const open = expandedId === t.id;
              const isOverdue =
                t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "DONE";
              return (
                <li
                  key={t.id}
                  className={`overflow-hidden rounded-xl border transition-all duration-300 ${
                    open
                      ? "border-fuchsia-400/40 bg-white/10 shadow-lg shadow-fuchsia-500/10"
                      : "border-white/5 bg-white/5 hover:border-white/20 hover:bg-white/[0.07]"
                  } ${isOverdue ? "border-red-500/30" : ""}`}
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 p-4 text-left"
                    onClick={() => setExpandedId(open ? null : t.id)}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-white">{t.title}</p>
                      <p className="text-xs text-zinc-500">
                        {t.project.name}
                        {t.dueDate && ` · ${new Date(t.dueDate).toLocaleDateString()}`}
                        {"kind" in t && t.kind === "overdue" && " · 🔥 overdue"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={t.status} />
                      <span
                        className={`text-zinc-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                      >
                        ▼
                      </span>
                    </div>
                  </button>

                  {open && (
                    <div className="border-t border-white/10 px-4 pb-4 pt-3 animate-in fade-in">
                      <p className="mb-3 text-xs text-zinc-500">quick status update</p>
                      <div className="flex flex-wrap gap-2">
                        {STATUSES.map((s) => (
                          <button
                            key={s}
                            type="button"
                            disabled={updatingId === t.id || t.status === s}
                            onClick={() => updateStatus(t.id, s)}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                              t.status === s
                                ? "bg-fuchsia-500 text-white"
                                : "bg-white/10 text-zinc-300 hover:bg-white/20"
                            } disabled:opacity-40`}
                          >
                            {updatingId === t.id && t.status !== s
                              ? "..."
                              : s === "TODO"
                                ? "📋 to-do"
                                : s === "IN_PROGRESS"
                                  ? "⚡ cooking"
                                  : "✅ done"}
                          </button>
                        ))}
                        <Link
                          href={`/projects/${t.project.id}`}
                          className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-cyan-300 hover:bg-white/10"
                        >
                          open project →
                        </Link>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass p-6">
          <h2 className="text-lg font-bold text-white">🎯 your queue</h2>
          <p className="text-xs text-zinc-500">{data.myTasks.length} assigned to you</p>
          {data.myTasks.length === 0 ? (
            <p className="mt-6 text-sm text-zinc-500">you&apos;re free — no tasks rn. enjoy!</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {data.myTasks.slice(0, 5).map((t) => (
                <li
                  key={t.id}
                  className="group flex items-center justify-between gap-2 rounded-xl bg-white/5 p-3 transition hover:bg-white/10"
                >
                  <Link
                    href={`/projects/${t.project.id}`}
                    className="min-w-0 flex-1 font-medium text-white group-hover:text-fuchsia-300"
                  >
                    {t.title}
                  </Link>
                  <select
                    value={t.status}
                    disabled={updatingId === t.id}
                    onChange={(e) => updateStatus(t.id, e.target.value)}
                    className="input-field !mt-0 w-auto py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="glass border-red-500/20 bg-gradient-to-br from-red-500/10 to-transparent p-6">
          <h2 className="text-lg font-bold text-red-300">⏰ overdue zone</h2>
          {data.overdueTasks.length === 0 ? (
            <p className="mt-6 text-sm text-emerald-400">no overdue — you&apos;re eating 🍽️</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {data.overdueTasks.slice(0, 5).map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-red-500/10 p-3 transition hover:bg-red-500/20"
                >
                  <Link
                    href={`/projects/${t.project.id}`}
                    className="font-medium text-white hover:text-red-200"
                  >
                    {t.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => updateStatus(t.id, "DONE")}
                    disabled={updatingId === t.id}
                    className="shrink-0 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/40"
                  >
                    {updatingId === t.id ? "..." : "✅ mark done"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="glass p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">🚀 recent projects</h2>
          <Link href="/projects" className="text-sm font-semibold text-fuchsia-400 hover:text-cyan-300">
            see all →
          </Link>
        </div>
        {data.recentProjects.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            nothing yet.{" "}
            <Link href="/projects" className="text-fuchsia-400 hover:underline">
              start a project
            </Link>
          </p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {data.recentProjects.map((p, i) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="glass-hover rounded-full border border-white/10 px-5 py-2 text-sm font-medium text-white transition hover:scale-105"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {p.name}
              </Link>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
