"use client";

import { useState } from "react";
import { AlertCircle, Gauge, Keyboard, MousePointer2, Timer } from "lucide-react";

import CurrentActivity from "@/components/dashboard/CurrentActivity";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import FatigueAnalysis from "@/components/dashboard/FatigueAnalysis";
import KeyboardMetrics from "@/components/dashboard/KeyboardMetrics";
import LiveWebcamPreview from "@/components/dashboard/LiveWebcamPreview";
import MouseMetrics from "@/components/dashboard/MouseMetrics";
import SessionControls from "@/components/dashboard/SessionControls";
import WebcamMetrics from "@/components/dashboard/WebcamMetrics";

import useKeyboardTracker from "@/hooks/useKeyboardTracker";
import useMouseTracker from "@/hooks/useMouseTracker";
import useSessionTimer from "@/hooks/useSessionTimer";
import useWebcamTracker from "@/hooks/useWebcamTracker";

export default function DashboardPage() {
  const [sessionActive, setSessionActive] = useState(false);
  const [keyboardTracking, setKeyboardTracking] = useState(false);
  const [mouseTracking, setMouseTracking] = useState(false);

  const keyboardMetrics = useKeyboardTracker(sessionActive);
  const mouseMetrics = useMouseTracker(sessionActive);
  const sessionTimer = useSessionTimer(sessionActive);
  const webcamTracker = useWebcamTracker(sessionActive);

  const startSession = () => {
    setSessionActive(true);
    setKeyboardTracking(true);
    setMouseTracking(true);
  };

  const stopSession = () => {
    setSessionActive(false);
    setKeyboardTracking(false);
    setMouseTracking(false);
    sessionTimer.resetTimer();
  };

  const typingActivity =
    keyboardMetrics.totalKeystrokes > 100
      ? "High"
      : keyboardMetrics.totalKeystrokes > 30
      ? "Moderate"
      : "Low";

  const correctionFrequency =
    keyboardMetrics.backspaceCount > 20
      ? "High"
      : keyboardMetrics.backspaceCount > 5
      ? "Moderate"
      : "Low";

  const mouseEngagement =
    mouseMetrics.clickCount > 20
      ? "High"
      : mouseMetrics.clickCount > 5
      ? "Moderate"
      : "Low";

  const inactivityLevel =
    mouseMetrics.idleTime > 30
      ? "High"
      : mouseMetrics.idleTime > 10
      ? "Moderate"
      : "Low";

  const insights = [
    {
      icon: Keyboard,
      label: "Typing Activity",
      value: typingActivity,
      detail: `${keyboardMetrics.totalKeystrokes} keystrokes detected`,
      tone: "primary",
    },
    {
      icon: AlertCircle,
      label: "Corrections",
      value: correctionFrequency,
      detail: `${keyboardMetrics.backspaceCount} backspaces used`,
      tone: "warning",
    },
    {
      icon: MousePointer2,
      label: "Mouse Engagement",
      value: mouseEngagement,
      detail: `${mouseMetrics.clickCount} clicks recorded`,
      tone: "accent",
    },
    {
      icon: Timer,
      label: "Inactivity",
      value: inactivityLevel,
      detail: `${mouseMetrics.idleTime}s idle`,
      tone: "danger",
    },
  ];

  return (
    <main className="app-shell">
      <div className="app-container space-y-6 py-6 sm:py-8 lg:py-10">
        <DashboardHeader
          sessionActive={sessionActive}
          formattedTime={sessionTimer.formattedTime}
        />

        <SessionControls
          sessionActive={sessionActive}
          startSession={startSession}
          stopSession={stopSession}
        />

        <CurrentActivity
          sessionActive={sessionActive}
          keyboardTracking={keyboardTracking}
          mouseTracking={mouseTracking}
          webcamActive={webcamTracker.metrics.cameraActive}
        />

        <section className="surface-card p-6 sm:p-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                  <Gauge size={20} aria-hidden="true" />
                </span>
                <h2 className="text-2xl font-black text-[var(--foreground)] sm:text-3xl">
                  Behavioral Insights
                </h2>
              </div>
              <p className="mt-3 text-[var(--text-secondary)]">
                Live interpretation of user interaction patterns.
              </p>
            </div>
            <span className="status-pill self-start">
              <span className={`status-dot ${sessionActive ? "active" : ""}`} />
              {sessionActive ? "Updating live" : "Awaiting session"}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {insights.map((insight) => (
              <InsightCard key={insight.label} {...insight} />
            ))}
          </div>
        </section>

        <div className="grid gap-6 2xl:grid-cols-2">
          <KeyboardMetrics keyboardMetrics={keyboardMetrics} />
          <MouseMetrics mouseMetrics={mouseMetrics} />
        </div>

        <WebcamMetrics webcamMetrics={webcamTracker.metrics} />

        <FatigueAnalysis />

        <LiveWebcamPreview sessionActive={sessionActive} />
      </div>
    </main>
  );
}

function InsightCard({ icon: Icon, label, value, detail, tone }) {
  const tones = {
    primary: "bg-[var(--primary-soft)] text-[var(--primary)]",
    warning: "bg-[var(--warning-soft)] text-[var(--warning)]",
    accent: "bg-[var(--accent-soft)] text-[var(--accent)]",
    danger: "bg-[var(--danger-soft)] text-[var(--danger)]",
  };

  return (
    <article className="metric-card">
      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tones[tone]}`}>
        <Icon size={21} aria-hidden="true" />
      </span>
      <p className="mt-5 text-sm font-semibold text-[var(--text-muted)]">{label}</p>
      <h3 className="mt-2 text-3xl font-black text-[var(--foreground)]">{value}</h3>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{detail}</p>
    </article>
  );
}
