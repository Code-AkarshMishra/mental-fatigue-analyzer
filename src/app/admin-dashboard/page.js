"use client";

import Link from "next/link";
import { Activity, ArrowLeft, Database, Download, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

const STORAGE_KEY = "neurotrack_session_events";

export default function AdminDashboardPage() {
  const [events, setEvents] = useState(() => {
    if (typeof window === "undefined") return [];

    const storedEvents = window.localStorage.getItem(STORAGE_KEY);
    return storedEvents ? JSON.parse(storedEvents) : [];
  });

  const summary = useMemo(() => {
    const samples = events.filter((event) => event.type === "metrics_sample");
    const latestSample = samples.at(-1);

    return {
      totalEvents: events.length,
      samples: samples.length,
      activityDrops: events.filter((event) => event.type === "activity_drop_detected").length,
      latestRole: latestSample?.role || "-",
      latestTask: latestSample?.task || "-",
      latestProductivity: latestSample?.engagement?.productivityScore ?? "-",
      latestFatigueRisk: latestSample?.engagement?.fatigueRisk || "-",
    };
  }, [events]);

  const downloadData = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `neurotrack-admin-events-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEvents([]);
  };

  return (
    <main className="app-shell">
      <div className="app-container space-y-6 py-6 sm:py-8 lg:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/dashboard" className="btn-secondary self-start">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Dashboard</span>
          </Link>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button className="btn-secondary" type="button" onClick={downloadData}>
              <Download size={18} aria-hidden="true" />
              <span>Export JSON</span>
            </button>
            <button className="btn-danger" type="button" onClick={clearData}>
              <Trash2 size={18} aria-hidden="true" />
              <span>Clear Local Data</span>
            </button>
          </div>
        </div>

        <section className="surface-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Activity size={22} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-3xl font-black text-[var(--foreground)]">
                Admin Monitoring Dashboard
              </h1>
              <p className="mt-1 text-[var(--text-secondary)]">
                Developer view for locally collected user activity JSON.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Metric title="Total Events" value={summary.totalEvents} />
          <Metric title="Metric Samples" value={summary.samples} />
          <Metric title="Activity Drops" value={summary.activityDrops} />
          <Metric title="Productivity" value={`${summary.latestProductivity}%`} />
          <Metric title="Latest Role" value={summary.latestRole} />
          <Metric title="Latest Task" value={summary.latestTask} />
          <Metric title="Fatigue Risk" value={summary.latestFatigueRisk} />
        </section>

        <section className="surface-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--foreground)]">
              <Database size={20} aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-black text-[var(--foreground)]">
              Event Stream
            </h2>
          </div>

          <pre className="mt-6 max-h-[620px] overflow-auto rounded-2xl border border-[var(--border)] bg-slate-950 p-4 text-xs leading-5 text-slate-100 sm:text-sm">
            {JSON.stringify(events.slice().reverse(), null, 2)}
          </pre>
        </section>
      </div>
    </main>
  );
}

function Metric({ title, value }) {
  return (
    <article className="metric-card">
      <p className="text-sm font-semibold text-[var(--text-muted)]">{title}</p>
      <h2 className="mt-2 break-words text-2xl font-black text-[var(--foreground)]">
        {value}
      </h2>
    </article>
  );
}
